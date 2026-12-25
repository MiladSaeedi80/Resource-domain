import type {Metadata} from 'next';
import './globals.css';
export const metadata:Metadata={title:'Resource Index — Design resources, curated',description:'Find, evaluate and save useful design resources in one focused library.',robots:{index:false,follow:false},openGraph:{title:'Resource Index',description:'Find the right design resource, faster.'},twitter:{card:'summary',title:'Resource Index',description:'A focused library for useful design resources.'}};
export default function RootLayout({children}:Readonly<{children:React.ReactNode}>){return <html lang="en" dir="ltr"><body>{children}</body></html>}
