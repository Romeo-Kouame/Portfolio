import { notFound } from 'next/navigation';

// Any address no page answers: the site's own 404, in the visitor's language.
export default function CatchAll() {
  notFound();
}
