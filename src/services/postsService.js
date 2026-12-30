import { supabase } from "../lib/supabase";

export async function translatePostText({ text, sourceLang = "auto", targetLang = "en" }) {
  const clean = String(text || "").trim();
  if (!clean) return { translatedText: "", fallback: true };

  if (!supabase?.functions?.invoke) {
    return { translatedText: clean, fallback: true };
  }

  try {
    const { data, error } = await supabase.functions.invoke("translate-text", {
      body: { text: clean, sourceLang, targetLang },
    });

    if (error || !data) {
      return { translatedText: clean, fallback: true };
    }

    return {
      translatedText: data.translatedText || clean,
      fallback: Boolean(data.fallback),
    };
  } catch (_e) {
    return { translatedText: clean, fallback: true };
  }
}

export async function insertTradePost({
  postType = "Sell Offer",
  title,
  description,
  qty,
  port,
  price,
  stamp,
  stampKey,
  mediaUrl = null,
  mediaType = null,
  sourceLang = "auto",
  translatedTo = null,
  orgId = null,
}) {
  if (!supabase) {
    throw new Error("Supabase client is not initialized. Check .env / Expo extra config.");
  }

  let userId = null;
  try {
    const { data } = await supabase.auth.getUser();
    userId = data?.user?.id ?? null;
  } catch (_e) {
    userId = null;
  }

  const payload = {
    user_id: userId,
    org_id: orgId,
    post_type: postType,
    title: String(title || "").trim(),
    description: description ? String(description).trim() : null,
    qty: qty ? String(qty).trim() : null,
    port: port ? String(port).trim() : null,
    price: price ? String(price).trim() : null,
    stamp: stamp || null,
    stamp_key: stampKey || null,
    media_url: mediaUrl,
    media_type: mediaType,
    source_lang: sourceLang || null,
    translated_to: translatedTo || null,
  };

  const { data, error } = await supabase
    .from("posts")
    .insert(payload)
    .select()
    .single();

  if (error) throw error;
  return data;
}
