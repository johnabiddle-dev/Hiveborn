import HivebornShop from './home-shop';
import { getHiveShorts } from '@/lib/hive-shorts';

/** Refresh the homepage hourly so the Shorts reel can pick up new clips. */
export const revalidate = 3600;

export default async function HomePage() {
  const videos = await getHiveShorts();
  return <HivebornShop videos={videos} />;
}
