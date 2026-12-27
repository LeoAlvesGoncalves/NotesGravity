import fs from 'node:fs';
import { attachmentService } from '../services/attachmentService.js';
import { parsePositiveInt } from '../utils/normalizers.js';
import { sendCreated, sendNoContent } from '../utils/response.js';
import { AppError } from '../utils/AppError.js';

export const attachmentController = {
  async addYouTube(req, res, next) {
    try {
      const taskId = parsePositiveInt(req.params.id, 'id');
      const attachment = await attachmentService.addYouTubeAttachment(
        taskId,
        req.user.id,
        req.body.url,
      );
      return sendCreated(res, attachment);
    } catch (error) {
      return next(error);
    }
  },

  async addImage(req, res, next) {
    try {
      const taskId = parsePositiveInt(req.params.id, 'id');
      const attachment = await attachmentService.addImageAttachment(
        taskId,
        req.user.id,
        req.file,
      );
      return sendCreated(res, attachment);
    } catch (error) {
      return next(error);
    }
  },

  async downloadImage(req, res, next) {
    try {
      const taskId = parsePositiveInt(req.params.id, 'id');
      const attachmentId = parsePositiveInt(req.params.attachmentId, 'attachmentId');

      const { absolutePath, fileName, mimeType } =
        await attachmentService.getImageFileForDownload(
          taskId,
          attachmentId,
          req.user.id,
        );

      if (!fs.existsSync(absolutePath)) {
        throw new AppError(
          'Arquivo de imagem não encontrado no disco.',
          404,
          'FILE_NOT_FOUND',
        );
      }

      res.setHeader('Content-Type', mimeType || 'application/octet-stream');
      res.setHeader(
        'Content-Disposition',
        `inline; filename="${encodeURIComponent(fileName || 'image')}"`,
      );
      return res.sendFile(absolutePath);
    } catch (error) {
      return next(error);
    }
  },

  async remove(req, res, next) {
    try {
      const taskId = parsePositiveInt(req.params.id, 'id');
      const attachmentId = parsePositiveInt(req.params.attachmentId, 'attachmentId');

      await attachmentService.removeAttachment(taskId, attachmentId, req.user.id);
      return sendNoContent(res);
    } catch (error) {
      return next(error);
    }
  },
};
