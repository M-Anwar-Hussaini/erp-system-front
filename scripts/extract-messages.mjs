import { writeFileSync } from "fs";
import { translations } from "../../ERP-system-front-end/src/provider/home/dictionary.js";

writeFileSync("messages/en.json", JSON.stringify(translations.en, null, 2));
writeFileSync("messages/fa.json", JSON.stringify(translations.fa, null, 2));
console.log("Messages extracted to messages/en.json and messages/fa.json");
