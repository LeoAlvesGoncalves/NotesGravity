import { Router } from 'express';
import { attachmentController } from '../controllers/attachmentController.js';
import { uploadImageMiddleware } from '../middleware/uploadMiddleware.js';
import { validateYouTubeAttachment } from '../middleware/validateMiddleware.js';

const attachmentRoutes = Router({ mergeParams: true });

attachmentRoutes.post('/youtube', validateYouTubeAttachment, attachmentController.addYouTube);
attachmentRoutes.post('/image', uploadImageMiddleware, attachmentController.addImage);
attachmentRoutes.get('/:attachmentId/file', attachmentController.downloadImage);
attachmentRoutes.delete('/:attachmentId', attachmentController.remove);

export { attachmentRoutes };
