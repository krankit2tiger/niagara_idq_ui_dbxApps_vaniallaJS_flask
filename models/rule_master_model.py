# models/rule_master_model.py

from dataclasses import dataclass
from typing import List, Optional

@dataclass
class ValidationParameter:
    param_index: int
    param_name: str
    param_label_name: str
    param_description: str
    param_required: bool
    datatype: str
    allowed_values: Optional[str]
    default_value: Optional[str]

@dataclass
class ValidationRule:
    validation_id: int
    validation_library_name: str
    validation_name: str
    validation_desc: str
    validation_type: str
    validation_metrics: str
    validation_params: List[ValidationParameter]
