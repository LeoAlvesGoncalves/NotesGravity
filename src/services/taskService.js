import { taskRepository } from '../repositories/taskRepository.js';
import { attachmentRepository } from '../repositories/attachmentRepository.js';
import { storageProvider } from '../providers/storageProvider.js';
import { TASK_STATUS, VALID_TASK_STATUSES, ATTACHMENT_TYPES } from '../configs/constants.js';
import { AppError } from '../utils/AppError.js';
import { trimString } from '../utils/normalizers.js';

function formatAttachment(attachment) {
  const base = {
    id: attachment.id,
    task_id: attachment.task_id,
    type: attachment.type,
    created_at: attachment.created_at,
  };

  if (attachment.type === ATTACHMENT_TYPES.YOUTUBE) {
    return {
      ...base,
      url: attachment.url,
    };
  }

  return {
    ...base,
    file_name: attachment.file_name,
    mime_type: attachment.mime_type,
    size: attachment.size,
    download_url: `/tasks/${attachment.task_id}/attachments/${attachment.id}/file`,
  };
}

export const taskService = {
  async ensureTaskOwner(taskId, userId) {
    const task = await taskRepository.findById(taskId);
    if (!task) {
      throw new AppError('Tarefa não encontrada.', 404, 'TASK_NOT_FOUND');
    }

    if (task.user_id !== userId) {
      throw new AppError(
        'Você não tem permissão para acessar esta tarefa.',
        403,
        'FORBIDDEN_TASK_ACCESS',
      );
    }

    return task;
  },

  async create(userId, { title, description = '', status = TASK_STATUS.PENDING }) {
    const normalizedStatus = status || TASK_STATUS.PENDING;
    if (!VALID_TASK_STATUSES.includes(normalizedStatus)) {
      throw new AppError(
        'Status de tarefa inválido.',
        400,
        'INVALID_TASK_STATUS',
        { allowed: VALID_TASK_STATUSES, received: normalizedStatus },
      );
    }

    const task = await taskRepository.create({
      userId,
      title: trimString(title),
      description: typeof description === 'string' ? description.trim() : '',
      status: normalizedStatus,
    });

    return {
      ...task,
      attachments: [],
    };
  },

  async list(userId, { status } = {}) {
    let filterStatus;
    if (status) {
      if (!VALID_TASK_STATUSES.includes(status)) {
        throw new AppError(
          'Filtro de status inválido.',
          400,
          'INVALID_TASK_STATUS',
          { allowed: VALID_TASK_STATUSES, received: status },
        );
      }
      filterStatus = status;
    }

    const tasks = await taskRepository.findAllByUserId(userId, { status: filterStatus });
    const attachments = await attachmentRepository.findByTaskIds(tasks.map((task) => task.id));

    const attachmentsByTask = new Map();
    for (const attachment of attachments) {
      const list = attachmentsByTask.get(attachment.task_id) || [];
      list.push(formatAttachment(attachment));
      attachmentsByTask.set(attachment.task_id, list);
    }

    return tasks.map((task) => ({
      ...task,
      attachments: attachmentsByTask.get(task.id) || [],
    }));
  },

  async getById(taskId, userId) {
    const task = await this.ensureTaskOwner(taskId, userId);
    const attachments = await attachmentRepository.findByTaskId(task.id);

    return {
      ...task,
      attachments: attachments.map(formatAttachment),
    };
  },

  async update(taskId, userId, { title, description, status }) {
    const existingTask = await this.ensureTaskOwner(taskId, userId);

    const hasUpdates =
      title !== undefined || description !== undefined || status !== undefined;
    if (!hasUpdates) {
      throw new AppError(
        'Informe ao menos um campo para atualização (title, description ou status).',
        400,
        'EMPTY_UPDATE_PAYLOAD',
      );
    }

    const nextStatus = status !== undefined ? status : existingTask.status;
    if (!VALID_TASK_STATUSES.includes(nextStatus)) {
      throw new AppError(
        'Status de tarefa inválido.',
        400,
        'INVALID_TASK_STATUS',
        { allowed: VALID_TASK_STATUSES, received: nextStatus },
      );
    }

    const nextTitle = title !== undefined ? trimString(title) : existingTask.title;
    if (!nextTitle) {
      throw new AppError(
        'O título da tarefa não pode ser vazio.',
        400,
        'INVALID_TASK_TITLE',
      );
    }

    const nextDescription =
      description !== undefined
        ? (typeof description === 'string' ? description.trim() : '')
        : existingTask.description;

    const updated = await taskRepository.update(taskId, {
      title: nextTitle,
      description: nextDescription,
      status: nextStatus,
    });

    const attachments = await attachmentRepository.findByTaskId(taskId);
    return {
      ...updated,
      attachments: attachments.map(formatAttachment),
    };
  },

  async remove(taskId, userId) {
    await this.ensureTaskOwner(taskId, userId);

    const attachments = await attachmentRepository.findByTaskId(taskId);
    const deleted = await taskRepository.delete(taskId);

    if (!deleted) {
      throw new AppError('Tarefa não encontrada.', 404, 'TASK_NOT_FOUND');
    }

    // Remove do disco todos os arquivos de imagem vinculados à tarefa excluída
    await Promise.all(
      attachments
        .filter((att) => att.type === ATTACHMENT_TYPES.IMAGE && att.file_path)
        .map((att) => storageProvider.deleteFile(att.file_path)),
    );
  },
};

export { formatAttachment };
