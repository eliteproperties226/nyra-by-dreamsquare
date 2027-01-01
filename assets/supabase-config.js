// Supabase connection config — intentionally EMPTY until Muthu completes
// SETUP-SUPABASE.md. While null, leads go via WhatsApp only and the admin
// dashboard works browser-locally (localStorage). No fake "saved" claims.
// When ready, Muthu provides the project URL + anon (public) key through
// secure entry; never put the service_role key in this file.
window.DS_SUPABASE = null;
// Example shape after setup:
// window.DS_SUPABASE = { url: "https://YOUR-PROJECT.supabase.co", anonKey: "YOUR-ANON-PUBLIC-KEY" };
