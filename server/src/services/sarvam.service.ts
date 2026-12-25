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

/** A woman's voice for each language. Bulbul v4 has none in the last four, so v3 speaks those. */
const VOICES = {
    "hi-IN": { model: "bulbul:v4-flash", speaker: "ishita_enhi_customer" },
    "mr-IN": { model: "bulbul:v4-flash", speaker: "ishita_mr_conversational" },
    "en-IN": { model: "bulbul:v4-flash", speaker: "ishita_en_customer" },
    "bn-IN": { model: "bulbul:v4-flash", speaker: "roopa_bn_conversational" },
    "gu-IN": { model: "bulbul:v4-flash", speaker: "pooja_gu_customer" },
    "kn-IN": { model: "bulbul:v4-flash", speaker: "chaitra_kn_conversation" },
    "te-IN": { model: "bulbul:v4-flash", speaker: "kavitha_te_conversation" },
    "ta-IN": { model: "bulbul:v3", speaker: "ishita" },
    "ml-IN": { model: "bulbul:v3", speaker: "ishita" },
    "od-IN": { model: "bulbul:v3", speaker: "ishita" },
    "pa-IN": { model: "bulbul:v3", speaker: "ishita" },
} as const;

type SpokenLanguage = keyof typeof VOICES;

const SCRIPTS: [RegExp, SpokenLanguage][] = [
    [/\p{Script=Bengali}/u, "bn-IN"],
    [/\p{Script=Gujarati}/u, "gu-IN"],
    [/\p{Script=Kannada}/u, "kn-IN"],
    [/\p{Script=Telugu}/u, "te-IN"],
    [/\p{Script=Tamil}/u, "ta-IN"],
    [/\p{Script=Malayalam}/u, "ml-IN"],
    [/\p{Script=Oriya}/u, "od-IN"],
    [/\p{Script=Gurmukhi}/u, "pa-IN"],
];

/**
 * Picks the voice from the script the reply is written in, because a short message such as
 * "ok" can be heard as another language. Hindi and Marathi share a script, so those two rely
 * on the language that was heard.
 */
function toSpokenLanguage(text: string, heard: string | null): SpokenLanguage {
    const match = SCRIPTS.find(([script]) => script.test(text));
    if (match) return match[1];
    if (/\p{Script=Devanagari}/u.test(text)) return heard === "mr-IN" ? "mr-IN" : "hi-IN";
    return "en-IN";
}

export async function synthesizeSpeech(text: string, language: string | null) {
    const spokenLanguage = toSpokenLanguage(text, language);

    const response = await client.textToSpeech.convert({
        text,
        language_code: spokenLanguage,
        ...VOICES[spokenLanguage],
        output_audio_codec: "mp3",
    });

    const audio = response.audios[0];
    if (!audio) throw new Error("Sarvam returned no audio");

    return audio;
}
