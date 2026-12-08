import Link from "next/link";

export default function NotFound() {
  return <main id="icerik" className="shell missing-page">
    <p className="kicker"><i aria-hidden="true" /> 404</p>
    <h1>Sayfa bulunamadı</h1><p>Aradığınız parçaya katalogdan ulaşabilirsiniz.</p>
    <Link className="button primary" href="/motosiklet-yedek-parca/">Yedek parça kataloğu</Link>
  </main>;
}
