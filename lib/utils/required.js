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