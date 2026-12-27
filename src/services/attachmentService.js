import { attachmentRepository } from '../repositories/attachmentRepository.js';
import { taskService, formatAttachment } from './taskService.js';
import { youtubeProvider } from '../providers/youtubeProvider.js';
import { storageProvider } from '../providers/storageProvider.js';
import { ATTACHMENT_TYPES } from '../configs/constants.js';
import { AppError } from '../utils/AppError.js';

export const attachmentService = {
  async addYouTubeAttachment(taskId, userId, url) {
    await taskService.ensureTaskOwner(taskId, userId);

    const { normalizedUrl, videoId } = youtubeProvider.parseAndValidate(url);

    const attachment = await attachmentRepository.create({
      taskId,
      type: ATTACHMENT_TYPES.YOUTUBE,
      url: normalizedUrl,
    });

    return {
      ...formatAttachment(attachment),
      video_id: videoId,
    };
  },

  async addImageAttachment(taskId, userId, file) {
    if (!file) {
      throw new AppError(
        'Nenhum arquivo de imagem foi enviado. Utilize o campo "image" em multipart/form-data.',
        400,
        'IMAGE_FILE_REQUIRED',
      );
    }

    try {
      await taskService.ensureTaskOwner(taskId, userId);

      const relativePath = storageProvider.toRelativePath(file.path);

      const attachment = await attachmentRepository.create({
        taskId,
        type: ATTACHMENT_TYPES.IMAGE,
        filePath: relativePath,
        fileName: file.originalname,
        mimeType: file.mimetype,
        size: file.size,
      });

      return formatAttachment(attachment);
    } catch (error) {
      // Se falhar validação/autorização/banco, remove o arquivo recém-gravado em tmp/
      await storageProvider.deleteFile(file.path).catch(() => {});
      throw error;
    }
  },

  async getImageFileForDownload(taskId, attachmentId, userId) {
    await taskService.ensureTaskOwner(taskId, userId);

    const attachment = await attachmentRepository.findById(attachmentId);
    if (!attachment || attachment.task_id !== taskId) {
      throw new AppError('Anexo não encontrado para esta tarefa.', 404, 'ATTACHMENT_NOT_FOUND');
    }

    if (attachment.type !== ATTACHMENT_TYPES.IMAGE) {
      throw new AppError(
        'Este anexo não é uma imagem.',
        400,
        'ATTACHMENT_NOT_AN_IMAGE',
      );
    }

    const absolutePath = storageProvider.resolveSafePath(attachment.file_path);
    if (!absolutePath) {
      throw new AppError(
        'Caminho do arquivo inválido ou não permitido.',
        400,
        'INVALID_FILE_PATH',
      );
    }

    return {
      absolutePath,
      fileName: attachment.file_name,
      mimeType: attachment.mime_type,
    };
  },

  async removeAttachment(taskId, attachmentId, userId) {
    await taskService.ensureTaskOwner(taskId, userId);

    const attachment = await attachmentRepository.findById(attachmentId);
    if (!attachment || attachment.task_id !== taskId) {
      throw new AppError('Anexo não encontrado para esta tarefa.', 404, 'ATTACHMENT_NOT_FOUND');
    }

    await attachmentRepository.delete(attachment.id);

    if (attachment.type === ATTACHMENT_TYPES.IMAGE && attachment.file_path) {
      await storageProvider.deleteFile(attachment.file_path);
    }
  },
};
