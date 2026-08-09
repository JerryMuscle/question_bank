import PracticeApp from '@/components/PracticeApp';
import { questions } from '@/lib/questions';

export default function Home() {
  return <PracticeApp questions={questions} />;
}
