from datetime import datetime
from pydantic import BaseModel, ConfigDict


def to_camel(value: str) -> str:
    parts = value.split('_')
    return parts[0] + ''.join(word.capitalize() for word in parts[1:])


class APIModel(BaseModel):
    model_config = ConfigDict(
        from_attributes=True,
        populate_by_name=True,
        alias_generator=to_camel,
        json_encoders={datetime: lambda value: value.strftime('%Y-%m-%d')},
    )
