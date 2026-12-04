from datetime import datetime, timedelta, timezone
from math import asin, cos, radians, sin, sqrt

from fastapi import APIRouter, Depends, Header, HTTPException, Query, Response
from sqlalchemy import select, update
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.core.deps import get_current_user
from app.core.security import verify_password
from app.models.device import Device, DeviceStatus
from app.models.tracking import DeviceEvent, DevicePosition, DeviceSafetyZone
from app.models.user import User
from app.schemas.device import (
    DeviceClaim, DeviceOut, DeviceProfile, DeviceTelemetry,
    EventOut, PositionOut, SafetyZoneIn, SafetyZoneOut,
)

router = APIRouter(prefix="/devices", tags=["devices"])


def owned_device(device_id: int, db: Session, user: User) -> Device:
    device = db.scalar(select(Device).where(Device.id == device_id, Device.owner_id == user.id))
    if device is None:
        raise HTTPException(404, "Lunettes introuvables")
    return device


def add_event(db, device_id, kind, message, severity="info"):
    db.add(DeviceEvent(device_id=device_id, kind=kind, severity=severity, message=message))


def distance_m(latitude, longitude, zone):
    lat1, lat2 = radians(latitude), radians(zone.latitude)
    dlat, dlon = lat2 - lat1, radians(zone.longitude - longitude)
    value = sin(dlat / 2) ** 2 + cos(lat1) * cos(lat2) * sin(dlon / 2) ** 2
    return 6371000 * 2 * asin(sqrt(min(1, value)))


@router.get("", response_model=list[DeviceOut])
def list_devices(db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    return db.scalars(select(Device).where(Device.owner_id == user.id).order_by(Device.id)).all()


@router.post("/claim", response_model=DeviceOut)
def claim_device(payload: DeviceClaim, db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    # Conditional UPDATE prevents two concurrent requests from claiming the same glasses.
    device_id = db.scalar(
        update(Device)
        .where(Device.pairing_code == payload.pairing_code, Device.owner_id.is_(None), Device.is_active.is_(True))
        .values(owner_id=user.id, name=payload.name, wearer_name=payload.wearer_name,
                claimed_at=datetime.now(timezone.utc))
        .returning(Device.id)
    )
    if device_id is None:
        raise HTTPException(409, "Code invalide, lunettes désactivées ou déjà associées à un compte.")
    add_event(db, device_id, "paired", "Lunettes associées au compte. En attente des données du dispositif.")
    db.commit()
    return db.get(Device, device_id)


@router.patch("/{device_id}", response_model=DeviceOut)
def update_profile(device_id: int, payload: DeviceProfile, db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    device = owned_device(device_id, db, user)
    device.name, device.wearer_name = payload.name, payload.wearer_name
    db.commit()
    db.refresh(device)
    return device


@router.get("/{device_id}/positions", response_model=list[PositionOut])
def positions(device_id: int, hours: int = Query(24, ge=1, le=168), limit: int = Query(500, ge=1, le=2000),
              db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    owned_device(device_id, db, user)
    # Return the latest position even when it is older than the selected history period.
    latest = db.scalar(select(DevicePosition).where(DevicePosition.device_id == device_id)
                       .order_by(DevicePosition.recorded_at.desc(), DevicePosition.id.desc()).limit(1))
    result = list(db.scalars(select(DevicePosition).where(
        DevicePosition.device_id == device_id,
        DevicePosition.recorded_at >= datetime.now(timezone.utc) - timedelta(hours=hours),
    ).order_by(DevicePosition.recorded_at.desc(), DevicePosition.id.desc()).limit(limit)).all())
    if not result and latest:
        result.append(latest)
    return list(reversed(result))


@router.get("/{device_id}/events", response_model=list[EventOut])
def events(device_id: int, limit: int = Query(100, ge=1, le=500),
           db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    owned_device(device_id, db, user)
    return db.scalars(select(DeviceEvent).where(DeviceEvent.device_id == device_id)
                      .order_by(DeviceEvent.created_at.desc(), DeviceEvent.id.desc()).limit(limit)).all()


@router.get("/{device_id}/safety-zone", response_model=SafetyZoneOut | None)
def get_zone(device_id: int, db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    owned_device(device_id, db, user)
    return db.get(DeviceSafetyZone, device_id)


@router.put("/{device_id}/safety-zone", response_model=SafetyZoneOut)
def save_zone(device_id: int, payload: SafetyZoneIn, db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    owned_device(device_id, db, user)
    zone = db.get(DeviceSafetyZone, device_id)
    if zone is None:
        zone = DeviceSafetyZone(device_id=device_id, **payload.model_dump())
        db.add(zone)
    else:
        for key, value in payload.model_dump().items():
            setattr(zone, key, value)
    add_event(db, device_id, "zone_updated", "Zone de sécurité enregistrée : " + payload.name)
    db.commit()
    db.refresh(zone)
    return zone


@router.delete("/{device_id}/safety-zone", status_code=204)
def delete_zone(device_id: int, db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    owned_device(device_id, db, user)
    zone = db.get(DeviceSafetyZone, device_id)
    if zone:
        db.delete(zone)
        add_event(db, device_id, "zone_removed", "Zone de sécurité supprimée.")
        db.commit()
    return Response(status_code=204)


@router.post("/ingest/{serial_number}", status_code=204)
def ingest(serial_number: str, payload: DeviceTelemetry,
           x_device_key: str = Header(min_length=8, max_length=72), db: Session = Depends(get_db)):
    """HTTP telemetry entry point for provisioned glasses, authenticated by their device key."""
    device = db.scalar(select(Device).where(Device.serial_number == serial_number).with_for_update())
    valid = False
    if device is not None and device.is_active:
        try:
            valid = verify_password(x_device_key, device.api_key_hash)
        except (ValueError, TypeError):
            pass
    if not valid:
        raise HTTPException(401, "Identifiants du dispositif invalides")

    now = datetime.now(timezone.utc)
    previous_seen = device.last_seen
    if previous_seen and previous_seen.tzinfo is None:
        previous_seen = previous_seen.replace(tzinfo=timezone.utc)
    if payload.status == DeviceStatus.CONNECTED and (
        device.status != DeviceStatus.CONNECTED or previous_seen is None
        or now - previous_seen > timedelta(minutes=2)
    ):
        add_event(db, device.id, "connected", "Une transmission des lunettes a été reçue.")
    elif payload.status != device.status:
        add_event(db, device.id, "device_error" if payload.status == DeviceStatus.ERROR else "offline",
                  "Les lunettes signalent une erreur technique." if payload.status == DeviceStatus.ERROR
                  else "Les lunettes signalent leur déconnexion.", "warning")
    if payload.battery_level is not None:
        if payload.battery_level <= 20 and (device.battery_level is None or device.battery_level > 20):
            add_event(db, device.id, "low_battery", "Batterie faible : pensez à recharger les lunettes.", "warning")
        device.battery_level = payload.battery_level

    if payload.latitude is not None:
        previous = db.scalar(select(DevicePosition).where(DevicePosition.device_id == device.id)
                             .order_by(DevicePosition.recorded_at.desc(), DevicePosition.id.desc()).limit(1))
        zone = db.get(DeviceSafetyZone, device.id)
        if zone and distance_m(payload.latitude, payload.longitude, zone) > zone.radius_m:
            if previous is None or distance_m(previous.latitude, previous.longitude, zone) <= zone.radius_m:
                add_event(db, device.id, "zone_exit", "Position reçue en dehors de la zone « " + zone.name + " ».", "warning")
        db.add(DevicePosition(device_id=device.id, latitude=payload.latitude,
                              longitude=payload.longitude, accuracy_m=payload.accuracy_m, recorded_at=now))
    device.last_seen, device.status = now, payload.status
    db.commit()
    return Response(status_code=204)
