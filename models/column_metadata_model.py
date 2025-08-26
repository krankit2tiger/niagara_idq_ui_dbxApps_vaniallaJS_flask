from dataclasses import dataclass
from typing import List, Optional

@dataclass
class ColumnMetadata:
    column_name: str
    data_type: str
    comment: str
    is_nullable: str
    constraint_name: str
    ordinal_position: int
