from datetime import datetime

from pydantic import BaseModel, ConfigDict, Field, model_validator

from app.models.device import DeviceStatus


class DeviceProfile(BaseModel):
    model_config = ConfigDict(extra="forbid", str_strip_whitespace=True)

    name: str = Field(min_length=2, max_length=100)
    wearer_name: str = Field(min_length=2, max_length=100)


class DeviceClaim(DeviceProfile):
    pairing_code: str = Field(min_length=4, max_length=20)


class DeviceOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    serial_number: str
    name: str
    wearer_name: str
    is_active: bool
    status: DeviceStatus
    battery_level: int | None
    last_seen: datetime | None
    claimed_at: datetime | None


class PositionOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    latitude: float
    longitude: float
    accuracy_m: float | None
    recorded_at: datetime


class EventOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    kind: str
    severity: str
    message: str
    created_at: datetime


class SafetyZoneIn(BaseModel):
    model_config = ConfigDict(extra="forbid", str_strip_whitespace=True)

    name: str = Field(min_length=2, max_length=100)
    latitude: float = Field(ge=-90, le=90)
    longitude: float = Field(ge=-180, le=180)
    radius_m: int = Field(ge=100, le=50000)


class SafetyZoneOut(SafetyZoneIn):
    model_config = ConfigDict(from_attributes=True)


class DeviceTelemetry(BaseModel):
    model_config = ConfigDict(extra="forbid")

    battery_level: int | None = Field(default=None, ge=0, le=100)
    status: DeviceStatus = DeviceStatus.CONNECTED
    latitude: float | None = Field(default=None, ge=-90, le=90)
    longitude: float | None = Field(default=None, ge=-180, le=180)
    accuracy_m: float | None = Field(default=None, gt=0, le=100000)

    @model_validator(mode="after")
    def coordinates_together(self):
        if (self.latitude is None) != (self.longitude is None):
            raise ValueError("Latitude et longitude doivent être transmises ensemble")
        if self.accuracy_m is not None and self.latitude is None:
            raise ValueError("La précision nécessite une position GPS")
        return self
