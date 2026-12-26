import re
from enum import Enum

from pydantic import BaseModel, EmailStr, Field, field_validator

SLUG_RE = re.compile(r"^[a-z0-9][a-z0-9-]{1,60}$")


class ContactMessage(BaseModel):
    """General website contact form submission."""

    name: str = Field(min_length=2, max_length=120)
    email: EmailStr
    phone: str = Field(min_length=7, max_length=25)
    message: str = Field(min_length=5, max_length=3000)

    @field_validator("name", "phone", "message")
    @classmethod
    def collapse_whitespace(cls, v: str) -> str:
        return " ".join(v.split())


class EnquiryType(str, Enum):
    request_quote = "request_quote"
    product_samples = "product_samples"
    whatsapp = "whatsapp"
    general = "general"


class ExportEnquiry(BaseModel):
    """International buyer enquiry / request for quote (spice exports)."""

    enquiryType: EnquiryType
    buyerName: str = Field(min_length=2, max_length=120)
    companyName: str = Field(min_length=2, max_length=150)
    businessEmail: EmailStr
    country: str = Field(min_length=2, max_length=80)
    contactNumber: str = Field(min_length=7, max_length=25)
    products: list[str] = Field(min_length=1, max_length=12)
    estimatedQuantity: str = Field(min_length=1, max_length=120)
    preferredPackaging: str = Field(min_length=2, max_length=120)
    qualitySpecifications: str = Field(default="", max_length=3000)
    destinationPort: str = Field(min_length=2, max_length=120)
    additionalRequirements: str = Field(default="", max_length=3000)
    website: str = Field(default="", max_length=0)  # honeypot — must stay empty

    @field_validator(
        "buyerName",
        "companyName",
        "country",
        "contactNumber",
        "estimatedQuantity",
        "preferredPackaging",
        "destinationPort",
    )
    @classmethod
    def collapse_whitespace(cls, v: str) -> str:
        return " ".join(v.split())

    @field_validator("products")
    @classmethod
    def validate_products(cls, v: list[str]) -> list[str]:
        for slug in v:
            if not SLUG_RE.match(slug):
                raise ValueError(f"Invalid product identifier: {slug}")
        return v

    @field_validator("website")
    @classmethod
    def honeypot_must_be_empty(cls, v: str) -> str:
        if v:
            raise ValueError("Spam detected")
        return v
