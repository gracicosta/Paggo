import type { IconType } from 'react-icons';
import {
  FaBaby,
  FaBicycle,
  FaBook,
  FaCamera,
  FaCartShopping,
  FaCat,
  FaDog,
  FaDumbbell,
  FaGift,
  FaLeaf,
  FaMusic,
  FaPaw,
  FaPlane,
  FaShirt,
  FaTag,
  FaUmbrellaBeach,
  FaWrench,
} from 'react-icons/fa6';

/**
 * Ícones que a pessoa pode escolher ao criar uma categoria (#24). O id é o que vai
 * salvo no servidor (`Category.icon`); a cor quem escolhe é o Paggo.
 */
export interface CustomIconOption {
  id: string;
  icon: IconType;
}

export const CUSTOM_ICONS: CustomIconOption[] = [
  { id: 'paw', icon: FaPaw },
  { id: 'cart', icon: FaCartShopping },
  { id: 'plane', icon: FaPlane },
  { id: 'gift', icon: FaGift },
  { id: 'gym', icon: FaDumbbell },
  { id: 'tools', icon: FaWrench },
  { id: 'baby', icon: FaBaby },
  { id: 'cat', icon: FaCat },
  { id: 'dog', icon: FaDog },
  { id: 'leaf', icon: FaLeaf },
  { id: 'music', icon: FaMusic },
  { id: 'book', icon: FaBook },
  { id: 'tshirt', icon: FaShirt },
  { id: 'bike', icon: FaBicycle },
  { id: 'camera', icon: FaCamera },
  { id: 'beach', icon: FaUmbrellaBeach },
];

/** Ícone salvo na categoria — `FaTag` quando o id é desconhecido (ex.: dado antigo). */
export const customCategoryIcon = (id: string): IconType =>
  CUSTOM_ICONS.find((i) => i.id === id)?.icon ?? FaTag;

/** Mesmas cores que o servidor usa ao criar a categoria (modo local/offline segue igual). */
export const CUSTOM_CATEGORY_COLORS = ['#7c3aed', '#0ea5e9', '#f97316', '#ec4899', '#14b8a6', '#eab308', '#ef4444', '#8b5cf6'];
