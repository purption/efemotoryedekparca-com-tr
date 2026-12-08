import Link from "next/link";
import { catalogPath, categoryPath, type Category, type Part } from "@/data/catalog";

export function CatalogNav({ category, part }: { category?: Category; part?: Part }) {
  const crumbs = [
    { name: "Ana sayfa", href: "/" },
    { name: "Parça kataloğu", href: catalogPath + "/" },
    ...(category ? [{ name: category.name, href: categoryPath(category) }] : []),
    ...(part ? [{ name: part.name, href: "" }] : []),
  ];

  return (
    <nav className="catalog-crumbs" aria-label="Sayfa yolu">
      <ol>
        {crumbs.map(({ name, href }, index) => (
          <li key={name}>
            {index === crumbs.length - 1
              ? <span aria-current="page">{name}</span>
              : <Link href={href}>{name}</Link>}
          </li>
        ))}
      </ol>
    </nav>
  );
}
