import { dilYukle } from "./dil";
import "./style.css";

// Bazı metinler modül yüklenirken okunduğu için dil, uygulamadan önce hazır olmalıdır.
await dilYukle();
await import("./basla");
