import crypto from "crypto";
import Imap from "imap";
import { simpleParser } from "mailparser";

const algorithm = "aes-256-gcm";
const ivLength = 16;

// Replace this with a key from your secure vault or environment variable
const ENCRYPTION_KEY = process.env.ENCRYPTION_KEY; // 32 bytes for AES-256

export const generatCode = (letter, number) => {
  const letters = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
  const randomLetters = Array(letter)
    .fill(0)
    .map(() => letters[Math.floor(Math.random() * letters.length)])
    .join("");

  const randomDigits = Math.floor(Math.random() * 100)
    .toString()
    .padStart(number, "0");

  return randomLetters + randomDigits;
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

  return `${iv.toString("hex")}:${authTag.toString("hex")}:${encrypted}`;
}

export function decrypt(encryptedData) {
  const [ivHex, authTagHex, encrypted] = encryptedData.split(":");
  const iv = Buffer.from(ivHex, "hex");
  const authTag = Buffer.from(authTagHex, "hex");

  const decipher = crypto.createDecipheriv(
    algorithm,
    Buffer.from(ENCRYPTION_KEY, "hex"),
    iv
  );
  decipher.setAuthTag(authTag);

  let decrypted = decipher.update(encrypted, "hex", "utf8");
  decrypted += decipher.final("utf8");

  return decrypted;
}

export async function fetchMails(imapConfig) {
  return new Promise((resolve, reject) => {
    const imap = new Imap({
      ...imapConfig,
      tlsOptions: { rejectUnauthorized: false }, // Remove in production
    });

    function openInbox(cb) {
      imap.openBox("INBOX", true, cb);
    }

    const mails = [];
    let pendingParses = 0;
    let fetchCompleted = false;

    function checkCompletion() {
      if (fetchCompleted && pendingParses === 0) {
        imap.end();
        resolve(mails.reverse());
      }
    }

    imap.once("ready", () => {
      console.log("IMAP connected successfully");
      openInbox((err, box) => {
        if (err) {
          console.error("Error opening INBOX:", err);
          imap.end();
          return reject(err);
        }
        console.log(`INBOX opened, total messages: ${box.messages.total}`);

        const total = box.messages.total;
        const fetchRange = total > 0 ? `1:${total}` : "1:*";

        const f = imap.seq.fetch(fetchRange, {
          bodies: "", // Fetch full email body
          struct: true,
        });

        f.on("message", (msg, seqno) => {
          console.log(`Processing message ${seqno}`);
          let buffer = "";

          msg.on("body", (stream) => {
            stream.on("data", (chunk) => {
              buffer += chunk.toString("utf8");
            });
          });

          msg.once("end", async () => {
            pendingParses++;
            try {
              const parsed = await simpleParser(buffer);
              const messageId = parsed.messageId;
              // console.log(messageId);

              mails.push({
                id: seqno,
                messageId,
                subject: parsed.subject || "No Subject",
                name: parsed.from.value[0].name,
                from: parsed.from.value[0].address,
                date: parsed.date || new Date(),
                text: parsed.text || "",
              });
              console.log(`Message ${seqno} parsed successfully`);
            } catch (err) {
              console.error(`Error parsing mail ${seqno}:`, err);
            } finally {
              pendingParses--;
              checkCompletion();
            }
          });
        });

        f.once("error", (err) => {
          console.error("Fetch error:", err);
          imap.end();
          reject(err);
        });

        f.once("end", () => {
          console.log("Done fetching messages");
          fetchCompleted = true;
          checkCompletion();
        });
      });
    });

    imap.once("error", (err) => {
      console.error("IMAP connection error:", err);
      if (
        err.message.includes("AUTH") ||
        err.message.includes("authentication") ||
        err.message.includes("login")
      ) {
        imap.end();
        return reject(
          new Error(
            "IMAP authentication failed: Incorrect username or password"
          )
        );
      }
      imap.end();
      reject(new Error(`IMAP connection error: ${err.message}`));
    });

    imap.once("end", () => {
      console.log("IMAP connection ended");
    });

    try {
      imap.connect();
    } catch (err) {
      console.error("Failed to initiate IMAP connection:", err);
      reject(
        new Error("Failed to initiate IMAP connection: Invalid configuration")
      );
    }
  });
}

export async function deleteMail(imapConfig, seqno) {
  return new Promise((resolve, reject) => {
    const imap = new Imap({
      ...imapConfig,
      tlsOptions: { rejectUnauthorized: false }, // Remove in production
    });

    function openInbox(cb) {
      imap.openBox("INBOX", false, cb); // false for read-write mode
    }

    imap.once("ready", () => {
      console.log("IMAP connected successfully for delete operation");
      openInbox((err, box) => {
        if (err) {
          console.error("Error opening INBOX:", err);
          imap.end();
          return reject(new Error(`Failed to open INBOX: ${err.message}`));
        }
        console.log(
          `INBOX opened for deletion, attempting to delete message ${seqno}`
        );

        // Add DELETED flag to the message
        imap.addFlags(seqno, "\\Deleted", (err) => {
          if (err) {
            console.error(
              `Error setting DELETED flag on message ${seqno}:`,
              err
            );
            imap.end();
            return reject(
              new Error(
                `Failed to mark message ${seqno} for deletion: ${err.message}`
              )
            );
          }

          // Expunge (permanently remove) messages marked as DELETED
          imap.expunge((err) => {
            if (err) {
              console.error(`Error expunging message ${seqno}:`, err);
              imap.end();
              return reject(
                new Error(`Failed to expunge message ${seqno}: ${err.message}`)
              );
            }

            console.log(`Message ${seqno} deleted successfully`);
            imap.end();
            resolve({ success: true, seqno });
          });
        });
      });
    });

    imap.once("error", (err) => {
      console.error("IMAP connection error:", err);
      if (
        err.message.includes("AUTH") ||
        err.message.includes("authentication") ||
        err.message.includes("login")
      ) {
        imap.end();
        return reject(
          new Error(
            "IMAP authentication failed: Incorrect username or password"
          )
        );
      }
      imap.end();
      reject(new Error(`IMAP connection error: ${err.message}`));
    });

    imap.once("end", () => {
      console.log("IMAP connection ended");
    });

    try {
      imap.connect();
    } catch (err) {
      console.error("Failed to initiate IMAP connection:", err);
      reject(
        new Error("Failed to initiate IMAP connection: Invalid configuration")
      );
    }
  });
}
