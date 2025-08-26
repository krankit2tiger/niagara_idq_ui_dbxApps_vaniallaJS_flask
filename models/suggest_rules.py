from typing import List
from pydantic import BaseModel, Field
    
    
class Column(BaseModel):
    column_name: str
    values: list

class TableColumnMetadata(BaseModel):
    columns: List[Column]
    
class SuggestIDQRulesModel(BaseModel):
    rules: List = Field(..., description="List of Suggested Great Expectation Rules")