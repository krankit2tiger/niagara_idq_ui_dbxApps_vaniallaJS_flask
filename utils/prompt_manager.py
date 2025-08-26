import os
import yaml

class PromptManager:
    """Load and format prompts for different LLM use case agents."""

    def get_prompt(self, agent: str, **kwargs) -> str:
        """Load and format the prompt for a given use case."""
        prompt_agent = self.load_prompts_from_yaml()
        if agent not in prompt_agent:
            raise ValueError(f"LLM Prompt for agent '{agent}' not found.")
        return prompt_agent.get(agent, {}).get('description').format(**kwargs)

    @staticmethod
    def load_prompts_from_yaml(yaml_file='config/prompt_config.yml'):
        """
        Load prompts configuration from a YAML file.

        Args:
            yaml_file (str): Path to the YAML configuration file.

        Returns:
            dict: Dictionary containing the agents' prompts configuration.

        Raises:
            FileNotFoundError: If the YAML configuration file does not exist.
        """
        
        # Check if the YAML file exists
        if not os.path.exists(yaml_file):
            raise FileNotFoundError(f"Prompts config file not found at {yaml_file}")
        
        # Open and read the YAML file
        with open(yaml_file, 'r') as file:
            config = yaml.safe_load(file)

        # Return the 'agents' section of the configuration
        return config.get('agents', {})
