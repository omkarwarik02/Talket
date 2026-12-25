import { SarvamAIClient} from "sarvamai";

export const client = new SarvamAIClient({
    apiSubscriptionKey:process.env.SARVAM_API_KEY
});
export async function transcribeAudio(audio:Buffer, filename:string, mimeType:string){
const response = await client.speechToText.transcribe({
    file:{data:audio, filename,contentType:mimeType},
    model:"saaras:v4",
    mode:"codemix",
    language_code:"unknown",
});

return {
    text:response.transcript,
    language:response.language_code ?? null,
}
}

const VOICES = {
    "hi-IN": "ishita_enhi_customer",
    "mr-IN": "ishita_mr_conversational",
    "en-IN": "ishita_en_customer",
} as const;

type SpokenLanguage = keyof typeof VOICES;

function toSpokenLanguage(language: string | null): SpokenLanguage {
    return language && language in VOICES ? (language as SpokenLanguage) : "hi-IN";
}

export async function synthesizeSpeech(text: string, language: string | null) {
    const spokenLanguage = toSpokenLanguage(language);

    const response = await client.textToSpeech.convert({
        text,
        language_code: spokenLanguage,
        model: "bulbul:v4-flash",
        speaker: VOICES[spokenLanguage],
        output_audio_codec: "mp3",
    });

    const audio = response.audios[0];
    if (!audio) throw new Error("Sarvam returned no audio");

    return audio;
}
