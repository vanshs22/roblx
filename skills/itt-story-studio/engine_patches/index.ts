import {registerRoot} from 'remotion';
import {photosReady} from './photo';
import {Root} from './Root';

photosReady.then(() => registerRoot(Root));
