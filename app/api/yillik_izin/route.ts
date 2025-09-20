import { NextResponse } from "next/server";
import pool from "@/lib/db";

function yearDiff(date1: Date, date2: Date): number {
  let diff = date2.getFullYear() - date1.getFullYear();
  if (
    date2.getMonth() < date1.getMonth() ||
    (date2.getMonth() === date1.getMonth() && date2.getDate() < date1.getDate())
  ) {
    diff--;
  }
  return diff;
}

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const ad = searchParams.get("ad");

  try {
    if (ad) {
      const result = await pool.query(
        `SELECT ad, soyad, dogum_tarihi, ise_giris, sicil_durumu
         FROM yillik_izin
         WHERE ad ILIKE $1`,
        [`%${ad}%`]
      );

      if (result.rowCount === 0) {
        return NextResponse.json(
          { error: "Kullanıcı bulunamadı veya izin bilgisi yok" },
          { status: 404 }
        );
      }

      const user = result.rows[0];
      const now = new Date();
      const dogum = new Date(user.dogum_tarihi);
      const iseGiris = new Date(user.ise_giris);

      let izinGunu = 0;
      const toplamYil = yearDiff(iseGiris, now);
      const izinYillari: { yil: number; gun: number }[] = [];

      for (let i = 1; i <= toplamYil; i++) {
        const yilinDonumu = new Date(iseGiris);
        yilinDonumu.setFullYear(iseGiris.getFullYear() + i);

        if (yilinDonumu <= now) {
          const oYildakiYas = yearDiff(dogum, yilinDonumu);
          const oYilinIzni = oYildakiYas >= 50 ? 20 : 14;
          izinGunu += oYilinIzni;
          izinYillari.push({ yil: i, gun: oYilinIzni });
        }
      }

      user.izin_hakki = izinGunu;
      user.izin_yillari = izinYillari;

      return NextResponse.json(user);
    } else {
      const result = await pool.query(
        "SELECT * FROM yillik_izin ORDER BY ise_giris DESC"
      );
      return NextResponse.json(result.rows);
    }
  } catch (error) {
    console.error("GET hatası:", error);
    return NextResponse.json({ error: "Sunucu hatası" }, { status: 500 });
  }
}
