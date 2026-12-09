'use client';

import Link from 'next/link';
import {usePathname} from 'next/navigation';

export default function HeaderNav() {
  const pathname = usePathname();

  const links = [
    { href: '/', label: 'Home' },
    { href: '/search', label: 'Search' },
    { href: '/games', label: 'My games' },
  ];

  return (
    <nav className="main-nav" aria-label="Primary navigation">
      <ul>
        {links.map(({ href, label }) => {
          const current = href === '/' ? pathname === '/' : pathname.startsWith(href);
          return (
            <li key={href}>
              <Link href={href} aria-current={current ? 'page' : undefined}>
                {label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
