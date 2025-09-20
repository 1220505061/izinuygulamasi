"use client";

import { useState } from "react";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

interface Kullanici {
  ad: string;
  soyad: string;
  dogum_tarihi: string;
  ise_giris: string;
  sicil_durumu: string;
  izin_hakki?: number;
  error?: string;
}

export default function HomePage() {
  const [ad, setAd] = useState("");
  const [kullanici, setKullanici] = useState<Kullanici | null>(null);

  const sorgula = async () => {
    if (!ad.trim()) {
      alert("Lütfen ad giriniz");
      return;
    }

    const res = await fetch(`/api/yillik_izin?ad=${encodeURIComponent(ad)}`);
    const data = await res.json();

    setKullanici(data);
  };

  return (
    <main className="min-h-screen bg-gray-100 p-10 flex flex-col items-center gap-10">
      <Card className="w-full max-w-xl">
        <CardHeader>
          <CardTitle>Kullanıcı Sorgulama</CardTitle>
        </CardHeader>
        <CardContent className="flex flex-col gap-4">
          <Input
            placeholder="Ad giriniz"
            value={ad}
            onChange={(e) => setAd(e.target.value)}
          />
          <Button onClick={sorgula}>Sorgula</Button>
          {kullanici && (
            <div className="mt-4">
              {"error" in kullanici ? (
                <p className="text-red-600">{kullanici.error}</p>
              ) : (
                <div>
                  <p><strong>{kullanici.ad} {kullanici.soyad}</strong></p>
                  <p>Doğum Tarihi: {new Date(kullanici.dogum_tarihi).toLocaleDateString()}</p>
                  <p>İşe Giriş: {new Date(kullanici.ise_giris).toLocaleDateString()}</p>
                  <p>Sicil Durumu: {kullanici.sicil_durumu}</p>
                  <p><strong>Yıllık İzin Hakkı: </strong>{kullanici.izin_hakki} gün</p>
                </div>
              )}
            </div>
          )}
        </CardContent>
      </Card>
    </main>
  );
}