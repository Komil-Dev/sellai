import Link from "next/link";

export default function NotFound() {
  return <main className="not-found-page"><h1>Sahifa topilmadi</h1><p>Bu sahifa mavjud emas.</p><Link className="primary-button" href="/">Bosh sahifaga qaytish</Link></main>;
}
