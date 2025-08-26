import os
import json
from typing import Dict

from models.suggest_rules import SuggestIDQRulesModel, TableColumnMetadata
from utils.prompt_manager import PromptManager
from langchain_openai import AzureChatOpenAI
from dotenv import load_dotenv

# Load env variables
load_dotenv()

from abc import ABC, abstractmethod

class BaseLLMAgent(ABC):
    """Abstract base class for all LLM-based use cases."""
    def __init__(self):
        """Initialize the base LLM agent."""
        pass
    
    @abstractmethod
    def execute(self, *args, **kwargs):
        """Each use case must implement this method."""
        pass

class SuggestIDQRulesAgent(BaseLLMAgent):
    """
    Suggests data quality rules using an LLM, based on column names and sample values.
    """

    @staticmethod
    def execute(table_column_metadata: TableColumnMetadata):
        """
        Suggest data quality rules for a given table's metadata.

        Args:
            table_column_metadata (TableColumnMetadata): Metadata containing column names and sample values

        Returns:
            List[SuggestIDQRule]: List of structured DQ rule suggestions
        """
        sample_data = SuggestIDQRulesAgent.__prepare_prompt_inputs(table_column_metadata.dict())

        # Build prompt with metadata
        input_text = PromptManager().get_prompt(
            "SUGGEST_GE_RULES", 
            sample_data=sample_data
        )

        # Create LLM instance (LangChain AzureOpenAI)
        llm = AzureChatOpenAI(
            model=os.getenv("open_ai_engine"),
            api_key=os.getenv("open_ai_key"),
            azure_endpoint=os.getenv("open_ai_host"),
            temperature=0,
            timeout=20,
            max_retries=2
        ).with_structured_output(schema=SuggestIDQRulesModel)

        # Call LLM and return rules
        response = llm.invoke(input_text)
        return response.rules

    @staticmethod
    def __prepare_prompt_inputs(table_column_metadata: Dict) -> str:
        """
        Prepares a CSV-style sample string for the prompt.

        Args:
            table_column_metadata (Dict): Dict containing `columns` with names and values

        Returns:
            str: CSV-style sample string with headers and values
        """
        columns = [
            column_detail["column_name"]
            for column_detail in table_column_metadata["columns"]
        ]

        if not columns:
            raise ValueError("No valid columns available for generating DQ rules.")

        # Transpose sample rows
        row_count = len(table_column_metadata["columns"][0]["values"])
        rows = []
        for i in range(row_count):
            row = [
                str(table_column_metadata["columns"][j]["values"][i]) 
                if table_column_metadata["columns"][j]["values"][i] is not None else "null"
                for j in range(len(columns))
            ]
            rows.append(", ".join(row))

        # Combine into final format: header + data rows
        sample_data = ", ".join(columns) + "\n" + "\n".join(rows)
        return sample_data
