import os
from sarvamai import SarvamAI
from sarvamai.play import save

client = SarvamAI(api_subscription_key=os.environ["SARVAM_API_KEY"])
audio = client.text_to_speech.convert(
    text="നമസ്കാരം ചേട്ടാ",
    language_code="ml-IN",
    model="bulbul:v3",
)
save(audio, "hello.wav")