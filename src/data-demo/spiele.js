/* ==========================================================================
   SPIELE — aus Spielplan_Weihnachtsturnier_2026.md
   Courts: Feld 1 = A, Feld 2 = B, Feld 3 = C.
   spielDatum im ISO-Format yyyy-MM-dd.
   ========================================================================== */
window.SPIELE = [
  /* ================= EINZEL ================= */

  /* ---------- Gruppe H60-E-A ---------- */
  { gruppe: 'H60-E-A', modus: 'einzel', court: 'C', spielDatum: '2026-12-24', zeit: '09:00', a: 'dinh-huu-thi', b: 'nguyen-cong-thanh', punkte: [11, 0], punktefix: true },
  { gruppe: 'H60-E-A', modus: 'einzel', court: 'A', spielDatum: '2026-12-24', zeit: '09:20', a: 'nguyen-phi-hoang', b: 'le-van-sinh', punkte: [8, 11], punktefix: true },
  { gruppe: 'H60-E-A', modus: 'einzel', court: 'B', spielDatum: '2026-12-24', zeit: '09:40', a: 'le-van-sinh', b: 'nguyen-cong-thanh', punkte: [4, 11], punktefix: true },
  { gruppe: 'H60-E-A', modus: 'einzel', court: 'C', spielDatum: '2026-12-24', zeit: '09:40', a: 'nguyen-phi-hoang', b: 'dinh-huu-thi', punkte: [9, 11], punktefix: true },
  { gruppe: 'H60-E-A', modus: 'einzel', court: 'C', spielDatum: '2026-12-24', zeit: '10:00', a: 'nguyen-phi-hoang', b: 'nguyen-cong-thanh', punkte: [11, 2], punktefix: true },
  { gruppe: 'H60-E-A', modus: 'einzel', court: 'A', spielDatum: '2026-12-24', zeit: '10:20', a: 'le-van-sinh', b: 'dinh-huu-thi', punkte: [9, 11], punktefix: true },

  /* ---------- Gruppe H60-E-B ---------- */
  { gruppe: 'H60-E-B', modus: 'einzel', court: 'A', spielDatum: '2026-12-24', zeit: '09:00', a: 'nguyen-cong-dung', b: 'nguyen-quang-vinh', punkte: [11, 1], punktefix: true },
  { gruppe: 'H60-E-B', modus: 'einzel', court: 'B', spielDatum: '2026-12-24', zeit: '09:00', a: 'bui-duc-hoa', b: 'nguyen-duc-phai', punkte: [11, 7], punktefix: true },
  { gruppe: 'H60-E-B', modus: 'einzel', court: 'B', spielDatum: '2026-12-24', zeit: '09:20', a: 'bui-duc-hoa', b: 'do-minh-chien', punkte: [0, 11], punktefix: true },
  { gruppe: 'H60-E-B', modus: 'einzel', court: 'C', spielDatum: '2026-12-24', zeit: '09:20', a: 'nguyen-duc-phai', b: 'nguyen-cong-dung', punkte: [3, 11], punktefix: true },
  { gruppe: 'H60-E-B', modus: 'einzel', court: 'A', spielDatum: '2026-12-24', zeit: '09:40', a: 'bui-duc-hoa', b: 'nguyen-quang-vinh', punkte: [11, 3], punktefix: true },
  { gruppe: 'H60-E-B', modus: 'einzel', court: 'A', spielDatum: '2026-12-24', zeit: '10:00', a: 'do-minh-chien', b: 'nguyen-duc-phai', punkte: [11, 2], punktefix: true },
  { gruppe: 'H60-E-B', modus: 'einzel', court: 'B', spielDatum: '2026-12-24', zeit: '10:00', a: 'bui-duc-hoa', b: 'nguyen-cong-dung', punkte: [5, 11], punktefix: true },
  { gruppe: 'H60-E-B', modus: 'einzel', court: 'B', spielDatum: '2026-12-24', zeit: '10:20', a: 'do-minh-chien', b: 'nguyen-quang-vinh', punkte: [11, 2], punktefix: true },
  { gruppe: 'H60-E-B', modus: 'einzel', court: 'A', spielDatum: '2026-12-24', zeit: '10:40', a: 'do-minh-chien', b: 'nguyen-cong-dung', punkte: [8, 11], punktefix: true },
  { gruppe: 'H60-E-B', modus: 'einzel', court: 'B', spielDatum: '2026-12-24', zeit: '10:40', a: 'nguyen-duc-phai', b: 'nguyen-quang-vinh', punkte: [3, 11], punktefix: true },

  /* ---------- Halbfinale (H60-E-HF) ---------- */
  { gruppe: 'H60-E-HF', modus: 'einzel', court: 'A', spielDatum: '2026-12-24', zeit: '11:00', a: 'dinh-huu-thi', b: 'nguyen-phi-hoang', punkte: [4, 11], punktefix: true },
  { gruppe: 'H60-E-HF', modus: 'einzel', court: 'B', spielDatum: '2026-12-24', zeit: '11:00', a: 'nguyen-cong-dung', b: 'do-minh-chien', punkte: [11, 9], punktefix: true },

  /* ---------- Spiel um Platz 3 (H60-E-P3) ---------- */
  { gruppe: 'H60-E-P3', modus: 'einzel', court: 'A', spielDatum: '2026-12-24', zeit: '11:20', a: null, b: null, punkte: [0, 0] },

  /* ---------- Finale (H60-E-F) ---------- */
  { gruppe: 'H60-E-F', modus: 'einzel', court: 'B', spielDatum: '2026-12-24', zeit: '11:20', a: null, b: null, punkte: [0, 0] },

  /* ---------- Gruppe HO-E-A ---------- */
  { gruppe: 'HO-E-A', modus: 'einzel', court: 'A', spielDatum: '2026-12-24', zeit: '11:40', a: 'giao-thien-nguyen', b: 'ta-hoang-hai', punkte: [11, 9], punktefix: true },
  { gruppe: 'HO-E-A', modus: 'einzel', court: 'B', spielDatum: '2026-12-24', zeit: '11:40', a: 'dinh-quang-thanh', b: 'nguyen-ngoc-thien', punkte: [6, 11], punktefix: true },
  { gruppe: 'HO-E-A', modus: 'einzel', court: 'A', spielDatum: '2026-12-24', zeit: '12:20', a: 'dinh-quang-thanh', b: 'ta-hoang-hai', punkte: [11, 7], punktefix: true },
  { gruppe: 'HO-E-A', modus: 'einzel', court: 'B', spielDatum: '2026-12-24', zeit: '12:20', a: 'giao-thien-nguyen', b: 'nguyen-ngoc-thien', punkte: [1, 11], punktefix: true },
  { gruppe: 'HO-E-A', modus: 'einzel', court: 'A', spielDatum: '2026-12-24', zeit: '13:00', a: 'nguyen-ngoc-thien', b: 'ta-hoang-hai', punkte: [11, 6], punktefix: true },
  { gruppe: 'HO-E-A', modus: 'einzel', court: 'B', spielDatum: '2026-12-24', zeit: '13:00', a: 'giao-thien-nguyen', b: 'dinh-quang-thanh', punkte: [11, 1], punktefix: true },

  /* ---------- Gruppe HO-E-B ---------- */
  { gruppe: 'HO-E-B', modus: 'einzel', court: 'A', spielDatum: '2026-12-24', zeit: '12:00', a: 'ben-vu', b: 'long-nguyen', punkte: [3, 11], punktefix: true },
  { gruppe: 'HO-E-B', modus: 'einzel', court: 'B', spielDatum: '2026-12-24', zeit: '12:00', a: 'nguyen-xuan-anh-tu', b: 'doan-van-minh', punkte: [6, 11], punktefix: true },
  { gruppe: 'HO-E-B', modus: 'einzel', court: 'A', spielDatum: '2026-12-24', zeit: '12:40', a: 'nguyen-xuan-anh-tu', b: 'ben-vu', punkte: [7, 11], punktefix: true },
  { gruppe: 'HO-E-B', modus: 'einzel', court: 'B', spielDatum: '2026-12-24', zeit: '12:40', a: 'doan-van-minh', b: 'long-nguyen', punkte: [11, 6], punktefix: true },
  { gruppe: 'HO-E-B', modus: 'einzel', court: 'A', spielDatum: '2026-12-24', zeit: '13:20', a: 'doan-van-minh', b: 'ben-vu', punkte: [11, 5], punktefix: true },
  { gruppe: 'HO-E-B', modus: 'einzel', court: 'B', spielDatum: '2026-12-24', zeit: '13:20', a: 'nguyen-xuan-anh-tu', b: 'long-nguyen', punkte: [11, 4], punktefix: true },

  /* ---------- Halbfinale (HO-E-HF) ---------- */
  { gruppe: 'HO-E-HF', modus: 'einzel', court: 'A', spielDatum: '2026-12-24', zeit: '13:40', a: null, b: null, punkte: [0, 0] },
  { gruppe: 'HO-E-HF', modus: 'einzel', court: 'B', spielDatum: '2026-12-24', zeit: '13:40', a: null, b: null, punkte: [0, 0] },

  /* ---------- Spiel um Platz 3 (HO-E-P3) ---------- */
  { gruppe: 'HO-E-P3', modus: 'einzel', court: 'A', spielDatum: '2026-12-24', zeit: '14:00', a: null, b: null, punkte: [0, 0] },

  /* ---------- Finale (HO-E-F) ---------- */
  { gruppe: 'HO-E-F', modus: 'einzel', court: 'B', spielDatum: '2026-12-24', zeit: '14:00', a: null, b: null, punkte: [0, 0] },

  /* ---------- Gruppe DA-E ---------- */
  { gruppe: 'DA-E', modus: 'einzel', court: 'C', spielDatum: '2026-12-24', zeit: '11:40', a: 'nguyen-thi-minh-nguyet', b: 'nguyen-my-ly', punkte: [3, 11], punktefix: true },
  { gruppe: 'DA-E', modus: 'einzel', court: 'C', spielDatum: '2026-12-24', zeit: '12:00', a: 'bui-thi-thu-huyen', b: 'nguyen-thu-huyen', punkte: [11, 2], punktefix: true },
  { gruppe: 'DA-E', modus: 'einzel', court: 'C', spielDatum: '2026-12-24', zeit: '12:20', a: 'nguyen-thi-minh-nguyet', b: 'bui-thi-thu-huyen', punkte: [4, 11], punktefix: true },
  { gruppe: 'DA-E', modus: 'einzel', court: 'C', spielDatum: '2026-12-24', zeit: '12:40', a: 'nguyen-my-ly', b: 'nguyen-thu-huyen', punkte: [2, 11], punktefix: true },
  { gruppe: 'DA-E', modus: 'einzel', court: 'C', spielDatum: '2026-12-24', zeit: '13:00', a: 'nguyen-thi-minh-nguyet', b: 'nguyen-thu-huyen', punkte: [11, 7], punktefix: true },
  { gruppe: 'DA-E', modus: 'einzel', court: 'C', spielDatum: '2026-12-24', zeit: '13:20', a: 'nguyen-my-ly', b: 'bui-thi-thu-huyen', punkte: [5, 11], punktefix: true },

  /* ================= PAARE ================= */

  /* ---------- Gruppe H60-D ---------- */
  { gruppe: 'H60-D', modus: 'doppel', court: 'A', spielDatum: '2026-12-24', zeit: '14:20', a: 'hoa-duong', b: 'dung-kiem', punkte: [11, 0], punktefix: true },
  { gruppe: 'H60-D', modus: 'doppel', court: 'B', spielDatum: '2026-12-24', zeit: '14:20', a: 'vinh-chien', b: 'phung-thi', punkte: [8, 11], punktefix: true },
  { gruppe: 'H60-D', modus: 'doppel', court: 'C', spielDatum: '2026-12-24', zeit: '14:20', a: 'phai-thanh', b: 'sinh-quan', punkte: [11, 8], punktefix: true },
  { gruppe: 'H60-D', modus: 'doppel', court: 'A', spielDatum: '2026-12-24', zeit: '14:40', a: 'hoa-duong', b: 'phung-thi', punkte: [3, 11], punktefix: true },
  { gruppe: 'H60-D', modus: 'doppel', court: 'B', spielDatum: '2026-12-24', zeit: '14:40', a: 'vinh-chien', b: 'sinh-quan', punkte: [11, 4], punktefix: true },
  { gruppe: 'H60-D', modus: 'doppel', court: 'C', spielDatum: '2026-12-24', zeit: '14:40', a: 'phai-thanh', b: 'dung-kiem', punkte: [1, 11], punktefix: true },
  { gruppe: 'H60-D', modus: 'doppel', court: 'A', spielDatum: '2026-12-24', zeit: '15:00', a: 'hoa-duong', b: 'sinh-quan', punkte: [11, 2], punktefix: true },
  { gruppe: 'H60-D', modus: 'doppel', court: 'B', spielDatum: '2026-12-24', zeit: '15:00', a: 'phung-thi', b: 'dung-kiem', punkte: [8, 11], punktefix: true },
  { gruppe: 'H60-D', modus: 'doppel', court: 'C', spielDatum: '2026-12-24', zeit: '15:00', a: 'vinh-chien', b: 'phai-thanh', punkte: [3, 11], punktefix: true },
  { gruppe: 'H60-D', modus: 'doppel', court: 'A', spielDatum: '2026-12-24', zeit: '15:20', a: 'hoa-duong', b: 'phai-thanh', punkte: [11, 9], punktefix: true },
  { gruppe: 'H60-D', modus: 'doppel', court: 'B', spielDatum: '2026-12-24', zeit: '15:20', a: 'vinh-chien', b: 'dung-kiem', punkte: [4, 11], punktefix: true },
  { gruppe: 'H60-D', modus: 'doppel', court: 'C', spielDatum: '2026-12-24', zeit: '15:20', a: 'sinh-quan', b: 'phung-thi', punkte: [6, 11], punktefix: true },
  { gruppe: 'H60-D', modus: 'doppel', court: 'A', spielDatum: '2026-12-24', zeit: '15:40', a: 'sinh-quan', b: 'dung-kiem', punkte: [5, 11], punktefix: true },
  { gruppe: 'H60-D', modus: 'doppel', court: 'B', spielDatum: '2026-12-24', zeit: '15:40', a: 'vinh-chien', b: 'hoa-duong', punkte: [11, 4], punktefix: true },
  { gruppe: 'H60-D', modus: 'doppel', court: 'C', spielDatum: '2026-12-24', zeit: '15:40', a: 'phai-thanh', b: 'phung-thi', punkte: [11, 5], punktefix: true },

  /* ---------- Halbfinale (H60-D-HF) ---------- */
  { gruppe: 'H60-D-HF', modus: 'doppel', court: 'A', spielDatum: '2026-12-24', zeit: '16:00', a: null, b: null, punkte: [0, 0] },
  { gruppe: 'H60-D-HF', modus: 'doppel', court: 'B', spielDatum: '2026-12-24', zeit: '16:00', a: null, b: null, punkte: [0, 0] },

  /* ---------- Spiel um Platz 3 (H60-D-P3) ---------- */
  { gruppe: 'H60-D-P3', modus: 'doppel', court: 'A', spielDatum: '2026-12-24', zeit: '16:20', a: null, b: null, punkte: [0, 0] },

  /* ---------- Finale (H60-D-F) ---------- */
  { gruppe: 'H60-D-F', modus: 'doppel', court: 'B', spielDatum: '2026-12-24', zeit: '16:20', a: null, b: null, punkte: [0, 0] },

  /* ---------- Gruppe DA-D ---------- */
  { gruppe: 'DA-D', modus: 'doppel', court: 'A', spielDatum: '2026-12-24', zeit: '16:40', a: 'nguyet-huyenb', b: 'huyenn-ha', punkte: [11, 8], punktefix: true },
  { gruppe: 'DA-D', modus: 'doppel', court: 'B', spielDatum: '2026-12-24', zeit: '16:40', a: 'ly-anna', b: 'hien-ha', punkte: [11, 6], punktefix: true },
  { gruppe: 'DA-D', modus: 'doppel', court: 'A', spielDatum: '2026-12-24', zeit: '17:00', a: 'nguyet-huyenb', b: 'ly-anna', punkte: [11, 9], punktefix: true },
  { gruppe: 'DA-D', modus: 'doppel', court: 'B', spielDatum: '2026-12-24', zeit: '17:00', a: 'huyenn-ha', b: 'hien-ha', punkte: [3, 11], punktefix: true },
  { gruppe: 'DA-D', modus: 'doppel', court: 'A', spielDatum: '2026-12-24', zeit: '17:20', a: 'nguyet-huyenb', b: 'hien-ha', punkte: [11, 7], punktefix: true },
  { gruppe: 'DA-D', modus: 'doppel', court: 'B', spielDatum: '2026-12-24', zeit: '17:20', a: 'ly-anna', b: 'huyenn-ha', punkte: [11, 7], punktefix: true },

  /* ---------- Halbfinale (DA-D-HF) ---------- */
  { gruppe: 'DA-D-HF', modus: 'doppel', court: 'A', spielDatum: '2026-12-24', zeit: '17:40', a: null, b: null, punkte: [0, 0] },
  { gruppe: 'DA-D-HF', modus: 'doppel', court: 'B', spielDatum: '2026-12-24', zeit: '17:40', a: null, b: null, punkte: [0, 0] },

  /* ---------- Spiel um Platz 3 (DA-D-P3) ---------- */
  { gruppe: 'DA-D-P3', modus: 'doppel', court: 'A', spielDatum: '2026-12-24', zeit: '18:00', a: null, b: null, punkte: [0, 0] },

  /* ---------- Finale (DA-D-F) ---------- */
  { gruppe: 'DA-D-F', modus: 'doppel', court: 'B', spielDatum: '2026-12-24', zeit: '18:00', a: null, b: null, punkte: [0, 0] },

  /* ---------- Gruppe HO-D ---------- */
  { gruppe: 'HO-D', modus: 'doppel', court: 'A', spielDatum: '2026-12-23', zeit: '09:00', a: 'giao-linh', b: 'long-duct', punkte: [11, 7], punktefix: true },
  { gruppe: 'HO-D', modus: 'doppel', court: 'B', spielDatum: '2026-12-23', zeit: '09:00', a: 'minh-hai', b: 'thien-huy', punkte: [5, 11], punktefix: true },
  { gruppe: 'HO-D', modus: 'doppel', court: 'C', spielDatum: '2026-12-23', zeit: '09:00', a: 'dat-thanh', b: 'duc-tu', punkte: [2, 11], punktefix: true },
  { gruppe: 'HO-D', modus: 'doppel', court: 'A', spielDatum: '2026-12-23', zeit: '09:20', a: 'giao-linh', b: 'thien-huy', punkte: [6, 11], punktefix: true },
  { gruppe: 'HO-D', modus: 'doppel', court: 'B', spielDatum: '2026-12-23', zeit: '09:20', a: 'bill-ben', b: 'duc-tu', punkte: [6, 11], punktefix: true },
  { gruppe: 'HO-D', modus: 'doppel', court: 'C', spielDatum: '2026-12-23', zeit: '09:20', a: 'long-duct', b: 'dat-thanh', punkte: [11, 1], punktefix: true },
  { gruppe: 'HO-D', modus: 'doppel', court: 'A', spielDatum: '2026-12-23', zeit: '09:40', a: 'minh-hai', b: 'long-duct', punkte: [2, 11], punktefix: true },
  { gruppe: 'HO-D', modus: 'doppel', court: 'B', spielDatum: '2026-12-23', zeit: '09:40', a: 'dat-thanh', b: 'bill-ben', punkte: [11, 4], punktefix: true },
  { gruppe: 'HO-D', modus: 'doppel', court: 'C', spielDatum: '2026-12-23', zeit: '09:40', a: 'duc-tu', b: 'thien-huy', punkte: [3, 11], punktefix: true },
  { gruppe: 'HO-D', modus: 'doppel', court: 'A', spielDatum: '2026-12-23', zeit: '10:00', a: 'giao-linh', b: 'bill-ben', punkte: [11, 7], punktefix: true },
  { gruppe: 'HO-D', modus: 'doppel', court: 'B', spielDatum: '2026-12-23', zeit: '10:00', a: 'long-duct', b: 'thien-huy', punkte: [0, 11], punktefix: true },
  { gruppe: 'HO-D', modus: 'doppel', court: 'C', spielDatum: '2026-12-23', zeit: '10:00', a: 'minh-hai', b: 'dat-thanh', punkte: [6, 11], punktefix: true },
  { gruppe: 'HO-D', modus: 'doppel', court: 'A', spielDatum: '2026-12-23', zeit: '10:20', a: 'giao-linh', b: 'dat-thanh', punkte: [11, 6], punktefix: true },
  { gruppe: 'HO-D', modus: 'doppel', court: 'B', spielDatum: '2026-12-23', zeit: '10:20', a: 'duc-tu', b: 'minh-hai', punkte: [1, 11], punktefix: true },
  { gruppe: 'HO-D', modus: 'doppel', court: 'C', spielDatum: '2026-12-23', zeit: '10:20', a: 'bill-ben', b: 'long-duct', punkte: [11, 1], punktefix: true },
  { gruppe: 'HO-D', modus: 'doppel', court: 'A', spielDatum: '2026-12-23', zeit: '10:40', a: 'giao-linh', b: 'minh-hai', punkte: [3, 11], punktefix: true },
  { gruppe: 'HO-D', modus: 'doppel', court: 'B', spielDatum: '2026-12-23', zeit: '10:40', a: 'duc-tu', b: 'long-duct', punkte: [11, 6], punktefix: true },
  { gruppe: 'HO-D', modus: 'doppel', court: 'C', spielDatum: '2026-12-23', zeit: '10:40', a: 'thien-huy', b: 'bill-ben', punkte: [0, 11], punktefix: true },
  { gruppe: 'HO-D', modus: 'doppel', court: 'A', spielDatum: '2026-12-23', zeit: '11:00', a: 'thien-huy', b: 'dat-thanh', punkte: [5, 11], punktefix: true },
  { gruppe: 'HO-D', modus: 'doppel', court: 'B', spielDatum: '2026-12-23', zeit: '11:00', a: 'bill-ben', b: 'minh-hai', punkte: [11, 3], punktefix: true },
  { gruppe: 'HO-D', modus: 'doppel', court: 'C', spielDatum: '2026-12-23', zeit: '11:00', a: 'giao-linh', b: 'duc-tu', punkte: [11, 5], punktefix: true },

  /* ---------- Halbfinale (HO-D-HF) ---------- */
  { gruppe: 'HO-D-HF', modus: 'doppel', court: 'A', spielDatum: '2026-12-23', zeit: '11:20', a: null, b: null, punkte: [0, 0] },
  { gruppe: 'HO-D-HF', modus: 'doppel', court: 'B', spielDatum: '2026-12-23', zeit: '11:20', a: null, b: null, punkte: [0, 0] },

  /* ---------- Spiel um Platz 3 (HO-D-P3) ---------- */
  { gruppe: 'HO-D-P3', modus: 'doppel', court: 'A', spielDatum: '2026-12-23', zeit: '11:40', a: null, b: null, punkte: [0, 0] },

  /* ---------- Finale (HO-D-F) ---------- */
  { gruppe: 'HO-D-F', modus: 'doppel', court: 'B', spielDatum: '2026-12-23', zeit: '11:40', a: null, b: null, punkte: [0, 0] },

  /* ================= EINZEL ================= */

  /* ---------- Gruppe JUN-E ---------- */
  { gruppe: 'JUN-E', modus: 'einzel', court: 'C', spielDatum: '2026-12-23', zeit: '11:40', a: 'erdrich-hoang', b: 'hoang-xuan-albert-dung', punkte: [11, 1], punktefix: true },
  { gruppe: 'JUN-E', modus: 'einzel', court: 'C', spielDatum: '2026-12-23', zeit: '13:20', a: 'hoang-xuan-albert-dung', b: 'nguyen-louis-hoang-nam', punkte: [2, 11], punktefix: true },
  { gruppe: 'JUN-E', modus: 'einzel', court: 'C', spielDatum: '2026-12-23', zeit: '13:40', a: 'nguyen-louis-hoang-nam', b: 'erdrich-hoang', punkte: [5, 11], punktefix: true },

  /* ================= PAARE ================= */

  /* ---------- Gruppe MX50-A ---------- */
  { gruppe: 'MX50-A', modus: 'doppel', court: 'A', spielDatum: '2026-12-23', zeit: '12:00', a: 'hoa-nguyet', b: 'phai-hien', punkte: [11, 3], punktefix: true },
  { gruppe: 'MX50-A', modus: 'doppel', court: 'B', spielDatum: '2026-12-23', zeit: '12:00', a: 'vinh-ha', b: 'quan-hanna', punkte: [11, 2], punktefix: true },
  { gruppe: 'MX50-A', modus: 'doppel', court: 'B', spielDatum: '2026-12-23', zeit: '12:20', a: 'vinh-ha', b: 'phai-hien', punkte: [6, 11], punktefix: true },
  { gruppe: 'MX50-A', modus: 'doppel', court: 'C', spielDatum: '2026-12-23', zeit: '12:20', a: 'hoa-nguyet', b: 'quan-hanna', punkte: [5, 11], punktefix: true },
  { gruppe: 'MX50-A', modus: 'doppel', court: 'C', spielDatum: '2026-12-23', zeit: '12:40', a: 'hoa-nguyet', b: 'vinh-ha', punkte: [9, 11], punktefix: true },
  { gruppe: 'MX50-A', modus: 'doppel', court: 'A', spielDatum: '2026-12-23', zeit: '13:00', a: 'quan-hanna', b: 'phai-hien', punkte: [6, 11], punktefix: true },

  /* ---------- Gruppe MX50-B ---------- */
  { gruppe: 'MX50-B', modus: 'doppel', court: 'C', spielDatum: '2026-12-23', zeit: '12:00', a: 'phung-huyenb', b: 'chien-duong', punkte: [4, 11], punktefix: true },
  { gruppe: 'MX50-B', modus: 'doppel', court: 'A', spielDatum: '2026-12-23', zeit: '12:20', a: 'sinh-ha', b: 'kiem-anna', punkte: [11, 8], punktefix: true },
  { gruppe: 'MX50-B', modus: 'doppel', court: 'A', spielDatum: '2026-12-23', zeit: '12:40', a: 'chien-duong', b: 'kiem-anna', punkte: [7, 11], punktefix: true },
  { gruppe: 'MX50-B', modus: 'doppel', court: 'B', spielDatum: '2026-12-23', zeit: '12:40', a: 'sinh-ha', b: 'phung-huyenb', punkte: [11, 5], punktefix: true },
  { gruppe: 'MX50-B', modus: 'doppel', court: 'B', spielDatum: '2026-12-23', zeit: '13:00', a: 'sinh-ha', b: 'chien-duong', punkte: [11, 1], punktefix: true },
  { gruppe: 'MX50-B', modus: 'doppel', court: 'C', spielDatum: '2026-12-23', zeit: '13:00', a: 'phung-huyenb', b: 'kiem-anna', punkte: [4, 11], punktefix: true },

  /* ---------- Halbfinale (MX50-HF) ---------- */
  { gruppe: 'MX50-HF', modus: 'doppel', court: 'A', spielDatum: '2026-12-23', zeit: '13:20', a: null, b: null, punkte: [0, 0] },
  { gruppe: 'MX50-HF', modus: 'doppel', court: 'B', spielDatum: '2026-12-23', zeit: '13:20', a: null, b: null, punkte: [0, 0] },

  /* ---------- Spiel um Platz 3 (MX50-P3) ---------- */
  { gruppe: 'MX50-P3', modus: 'doppel', court: 'A', spielDatum: '2026-12-23', zeit: '13:40', a: null, b: null, punkte: [0, 0] },

  /* ---------- Finale (MX50-F) ---------- */
  { gruppe: 'MX50-F', modus: 'doppel', court: 'B', spielDatum: '2026-12-23', zeit: '13:40', a: null, b: null, punkte: [0, 0] },

  /* ---------- Gruppe MXO ---------- */
  { gruppe: 'MXO', modus: 'doppel', court: 'A', spielDatum: '2026-12-23', zeit: '14:00', a: 'giao-ly', b: 'tiendat-kimngan', punkte: [11, 6], punktefix: true },
  { gruppe: 'MXO', modus: 'doppel', court: 'B', spielDatum: '2026-12-23', zeit: '14:00', a: 'duc-huyenn', b: 'long-shinguu', punkte: [5, 11], punktefix: true },
  { gruppe: 'MXO', modus: 'doppel', court: 'C', spielDatum: '2026-12-23', zeit: '14:00', a: 'thanh-ngan', b: 'bill-chau', punkte: [11, 5], punktefix: true },
  { gruppe: 'MXO', modus: 'doppel', court: 'A', spielDatum: '2026-12-23', zeit: '14:20', a: 'giao-ly', b: 'long-shinguu', punkte: [11, 3], punktefix: true },
  { gruppe: 'MXO', modus: 'doppel', court: 'B', spielDatum: '2026-12-23', zeit: '14:20', a: 'tiendat-kimngan', b: 'bill-chau', punkte: [0, 11], punktefix: true },
  { gruppe: 'MXO', modus: 'doppel', court: 'C', spielDatum: '2026-12-23', zeit: '14:20', a: 'duc-huyenn', b: 'thanh-ngan', punkte: [8, 11], punktefix: true },
  { gruppe: 'MXO', modus: 'doppel', court: 'A', spielDatum: '2026-12-23', zeit: '14:40', a: 'giao-ly', b: 'bill-chau', punkte: [11, 2], punktefix: true },
  { gruppe: 'MXO', modus: 'doppel', court: 'B', spielDatum: '2026-12-23', zeit: '14:40', a: 'long-shinguu', b: 'thanh-ngan', punkte: [2, 11], punktefix: true },
  { gruppe: 'MXO', modus: 'doppel', court: 'C', spielDatum: '2026-12-23', zeit: '14:40', a: 'tiendat-kimngan', b: 'duc-huyenn', punkte: [11, 9], punktefix: true },
  { gruppe: 'MXO', modus: 'doppel', court: 'A', spielDatum: '2026-12-23', zeit: '15:00', a: 'giao-ly', b: 'thanh-ngan', punkte: [1, 11], punktefix: true },
  { gruppe: 'MXO', modus: 'doppel', court: 'B', spielDatum: '2026-12-23', zeit: '15:00', a: 'bill-chau', b: 'duc-huyenn', punkte: [11, 3], punktefix: true },
  { gruppe: 'MXO', modus: 'doppel', court: 'C', spielDatum: '2026-12-23', zeit: '15:00', a: 'long-shinguu', b: 'tiendat-kimngan', punkte: [4, 11], punktefix: true },
  { gruppe: 'MXO', modus: 'doppel', court: 'A', spielDatum: '2026-12-23', zeit: '15:20', a: 'thanh-ngan', b: 'tiendat-kimngan', punkte: [11, 9], punktefix: true },
  { gruppe: 'MXO', modus: 'doppel', court: 'B', spielDatum: '2026-12-23', zeit: '15:20', a: 'bill-chau', b: 'long-shinguu', punkte: [2, 11], punktefix: true },
  { gruppe: 'MXO', modus: 'doppel', court: 'C', spielDatum: '2026-12-23', zeit: '15:20', a: 'giao-ly', b: 'duc-huyenn', punkte: [11, 8], punktefix: true },

  /* ---------- Halbfinale (MXO-HF) ---------- */
  { gruppe: 'MXO-HF', modus: 'doppel', court: 'A', spielDatum: '2026-12-23', zeit: '15:40', a: null, b: null, punkte: [0, 0] },
  { gruppe: 'MXO-HF', modus: 'doppel', court: 'B', spielDatum: '2026-12-23', zeit: '15:40', a: null, b: null, punkte: [0, 0] },

  /* ---------- Spiel um Platz 3 (MXO-P3) ---------- */
  { gruppe: 'MXO-P3', modus: 'doppel', court: 'A', spielDatum: '2026-12-23', zeit: '16:00', a: null, b: null, punkte: [0, 0] },

  /* ---------- Finale (MXO-F) ---------- */
  { gruppe: 'MXO-F', modus: 'doppel', court: 'B', spielDatum: '2026-12-23', zeit: '16:00', a: null, b: null, punkte: [0, 0] }
];
