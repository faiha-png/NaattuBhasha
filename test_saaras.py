import os
from sarvamai import SarvamAI

client = SarvamAI(api_subscription_key=os.environ["SARVAM_API_KEY"])
with open("hello.wav", "rb") as f:
    result = client.speech_to_text.transcribe(
        file=f, model="saaras:v4", mode="transcribe"
    )
print(result.transcript)