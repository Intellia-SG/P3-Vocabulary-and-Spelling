import { V01_LESSON } from '../../data/curriculumLessons';
import { SixPhaseLesson } from '../lesson/SixPhaseLesson';

export function V01PilotLesson(props) {
  return <SixPhaseLesson lesson={V01_LESSON} {...props} />;
}
