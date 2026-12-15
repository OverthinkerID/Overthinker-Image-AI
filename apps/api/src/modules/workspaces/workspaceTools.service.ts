import { prisma } from '../../db/client';
import { AppError } from '../../middleware/errorHandler';

export class WorkspaceToolsService {
  /** Fitur 82b & 88b: Workspace Usage & Quota Summary */
  async getWorkspaceQuotaSummary(workspaceId: string) {
    const workspace = await prisma.workspace.findUnique({
      where: { id: workspaceId },
      include: { subscription: true },
    });
    if (!workspace) {
      throw new AppError(404, 'WORKSPACE_NOT_FOUND', 'Workspace not found.');
    }

    const [projectsCount, membersCount, clientsCount, storageAgg] = await Promise.all([
      prisma.project.count({ where: { workspaceId } }),
      prisma.workspaceMember.count({ where: { workspaceId } }),
      prisma.client.count({ where: { workspaceId } }),
      prisma.storageObject.aggregate({
        where: { workspaceId },
        _count: true,
        _sum: { fileSize: true },
      }),
    ]);

    const plan = (workspace.subscription?.planId || 'FREE').toUpperCase();
    const maxProjects = plan.includes('ENTERPRISE') ? 500 : plan.includes('PRO') ? 50 : 10;
    const maxMembers = plan.includes('ENTERPRISE') ? 100 : plan.includes('PRO') ? 15 : 3;

    return {
      workspaceId,
      workspaceName: workspace.name,
      plan,
      usage: {
        projects: { used: projectsCount, limit: maxProjects },
        members: { used: membersCount, limit: maxMembers },
        clients: clientsCount,
        storageObjects: storageAgg._count || 0,
        storageBytes: storageAgg._sum?.fileSize || 0,
      },
      generatedAt: new Date().toISOString(),
    };
  }

  /** Fitur 85b: Client Portal Approval & Access Summary */
  async getPortalApprovalSummary(workspaceId: string) {
    const accesses = await prisma.clientPortalAccess.findMany({
      where: { workspaceId, isActive: true },
      include: {
        project: { select: { id: true, name: true, status: true } },
        user: { select: { id: true, name: true, email: true } },
      },
      orderBy: { createdAt: 'desc' },
    });

    const commentsCount = await prisma.projectComment.count({ where: { workspaceId } });

    return {
      workspaceId,
      activePortalGrants: accesses.length,
      downloadEnabledCount: accesses.filter((a) => a.allowDownloads).length,
      projectCommentsCount: commentsCount,
      grants: accesses.map((a) => ({
        accessId: a.id,
        projectId: a.projectId,
        projectName: a.project.name,
        clientName: a.user.name,
        clientEmail: a.user.email,
        allowDownloads: a.allowDownloads,
        allowApprovals: a.allowApprovals,
      })),
    };
  }
}
