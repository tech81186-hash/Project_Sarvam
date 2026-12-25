
import os
from pathlib import Path
from sarvamai import SarvamAI

# Load the local .env file without an extra dependency
env_file = Path(__file__).parent / ".env"

if env_file.exists():
    for line in env_file.read_text().splitlines():
        line = line.strip()
        if line and not line.startswith("#") and "=" in line:
            key, value = line.split("=", 1)
            os.environ.setdefault(key.strip(), value.strip().strip('"').strip("'"))

# Read API key securely
api_key = os.environ.get("SARVAM_API_KEY")

if not api_key:
    raise RuntimeError("SARVAM_API_KEY is missing. Check your .env file.")

# Initialize Sarvam client
client = SarvamAI(api_subscription_key=api_key)

# Make one chat completion request
response = client.chat.completions_v2(
    model="sarvam-105b",
    messages=[
        {
            "role": "user",
            "content": "Explain artificial intelligence in two simple sentences."
        }
    ],
)

# Print the model's reply, never the API key
print("Sarvam AI reply:")
print(response.choices[0].message.content)
