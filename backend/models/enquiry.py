import re
from enum import Enum

from pydantic import BaseModel, EmailStr, Field, field_validator

PHONE_RE = re.compile(r"^\+?[0-9][0-9\s\-()]{6,23}$")
ALLOWED_PRODUCTS = {
    "cumin-seeds",
    "coriander-seeds",
    "fennel-seeds",
    "turmeric",
    "red-chilli",
    "black-pepper",
    "cardamom",
    "fenugreek-seeds",
    "mustard-seeds",
    "other",
}


def _collapse(v):
    if isinstance(v, str):
        return " ".join(v.split())
    return v


class ContactMessage(BaseModel):
    """General website contact form submission."""

    name: str = Field(min_length=2, max_length=120)
    email: EmailStr
    phone: str = Field(min_length=7, max_length=25)
    message: str = Field(min_length=5, max_length=3000)
    website: str = Field(default="", max_length=0)  # honeypot — must stay empty

    @field_validator("name", "phone", "message", mode="before")
    @classmethod
    def collapse_whitespace(cls, v):
        return _collapse(v)

    @field_validator("phone")
    @classmethod
    def validate_phone(cls, v: str) -> str:
        if not PHONE_RE.match(v):
            raise ValueError("Enter a valid phone number with country code")
        return v

    @field_validator("website")
    @classmethod
    def honeypot_must_be_empty(cls, v: str) -> str:
        if v:
            raise ValueError("Spam detected")
        return v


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
    productForm: str = Field(default="", max_length=60)
    sampleRequired: bool = False
    targetMarket: str = Field(default="", max_length=200)
    website: str = Field(default="", max_length=0)  # honeypot — must stay empty
    submissionId: str | None = Field(default=None, max_length=64)

    @field_validator(
        "buyerName",
        "companyName",
        "country",
        "contactNumber",
        "estimatedQuantity",
        "preferredPackaging",
        "destinationPort",
        "qualitySpecifications",
        "additionalRequirements",
        "productForm",
        "targetMarket",
        mode="before",
    )
    @classmethod
    def collapse_whitespace(cls, v):
        return _collapse(v)

    @field_validator("contactNumber")
    @classmethod
    def validate_phone(cls, v: str) -> str:
        if not PHONE_RE.match(v):
            raise ValueError("Enter a valid contact number with country code")
        return v

    @field_validator("products")
    @classmethod
    def validate_products(cls, v: list[str]) -> list[str]:
        cleaned = []
        for slug in v:
            s = (slug or "").strip()
            if s not in ALLOWED_PRODUCTS:
                raise ValueError(f"Unknown product identifier: {s}")
            if s not in cleaned:
                cleaned.append(s)
        return cleaned

    @field_validator("website")
    @classmethod
    def honeypot_must_be_empty(cls, v: str) -> str:
        if v:
            raise ValueError("Spam detected")
        return v
