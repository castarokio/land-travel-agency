const { createClient } = require("@supabase/supabase-js");

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

async function createBucket(supabase, bucketName) {
  try {
    console.log(`Creating '${bucketName}' storage bucket...`);
    const { data, error } = await supabase.storage.createBucket(bucketName, {
      public: true,
      allowedMimeTypes: ["image/jpeg", "image/png", "image/webp", "application/pdf"],
      fileSizeLimit: 10 * 1024 * 1024, // 10MB
    });

    if (error) {
      if (error.message.includes("already exists")) {
        console.log(`✓ '${bucketName}' storage bucket already exists!`);
      } else {
        throw error;
      }
    } else {
      console.log(`🎉 '${bucketName}' storage bucket created successfully!`, data);
    }
  } catch (err) {
    console.error(`❌ Failed to create '${bucketName}' storage bucket:`, err.message);
  }
}

async function main() {
  if (!supabaseUrl || !serviceRoleKey) {
    throw new Error("Renseignez NEXT_PUBLIC_SUPABASE_URL et SUPABASE_SERVICE_ROLE_KEY pour cette instance.");
  }
  console.log("Connecting to Supabase Admin client...");
  const supabase = createClient(supabaseUrl, serviceRoleKey, {
    auth: { persistSession: false },
  });

  await createBucket(supabase, "dossiers");
  // The catalog migration creates and configures the assets bucket.
}

main().catch((error) => { console.error(error.message); process.exitCode = 1; });
