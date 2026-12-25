// The names are the ids in Sprite.tsx, without "i-".
export type IconName = 'pin' | 'menu' | 'x' | 'phone' | 'nav' | 'insta' | 'fb' | 'wa' | 'prev' | 'next' | 'clock' | 'mail';

export default function Icon({ name }: { name: IconName }) {
  return <svg className="ic" aria-hidden="true"><use href={`#i-${name}`} /></svg>;
}
