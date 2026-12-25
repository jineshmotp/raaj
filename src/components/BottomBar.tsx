import { Call, Directions, WhatsApp } from './Links.tsx';

export default function BottomBar() {
  return <div className="bar"><Call className="">Call</Call><WhatsApp className="hot">WhatsApp</WhatsApp><Directions>Directions</Directions></div>;
}
