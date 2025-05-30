import crypto from "crypto";

const algorithm = "aes-256-gcm";
const ivLength = 16;

// Replace this with a key from your secure vault or environment variable
const ENCRYPTION_KEY = process.env.ENCRYPTION_KEY; // 32 bytes for AES-256

export const generatCode = (letter, number) => {
  // Generate 2 random uppercase letters
  const letters = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
  const randomLetters = Array(letter)
    .fill(0)
    .map(() => letters[Math.floor(Math.random() * letters.length)])
    .join("");

  // Generate 2 random digits
  const randomDigits = Math.floor(Math.random() * 100)
    .toString()
    .padStart(number, "0");

  // Combine letters and digits
  const code = randomLetters + randomDigits;
  return code;
};

export function encrypt(text) {
  const iv = crypto.randomBytes(ivLength);
  const cipher = crypto.createCipheriv(
    algorithm,
    Buffer.from(ENCRYPTION_KEY, "hex"),
    iv
  );

  let encrypted = cipher.update(text, "utf8", "hex");
  encrypted += cipher.final("hex");

  const authTag = cipher.getAuthTag();

  return iv.toString("hex") + ":" + authTag.toString("hex") + ":" + encrypted;
}


export function decrypt(encryptedData) {
  const [ivHex, authTagHex, encrypted] = encryptedData.split(':');
  const iv = Buffer.from(ivHex, 'hex');
  const authTag = Buffer.from(authTagHex, 'hex');

  const decipher = crypto.createDecipheriv(algorithm, Buffer.from(ENCRYPTION_KEY, 'hex'), iv);
  decipher.setAuthTag(authTag);

  let decrypted = decipher.update(encrypted, 'hex', 'utf8');
  decrypted += decipher.final('utf8');

  return decrypted;
}
