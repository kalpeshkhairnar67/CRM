package com.sargsoftech.sargcrm.controller;

import com.sargsoftech.sargcrm.dto.DailyReportRequest;
import com.sargsoftech.sargcrm.dto.ProjectRequest;
import com.sargsoftech.sargcrm.dto.ProjectResponses;
import com.sargsoftech.sargcrm.dto.ProjectFileResponse;
import com.sargsoftech.sargcrm.dto.ProjectModuleStatusRequest;
import com.sargsoftech.sargcrm.dto.ProjectStatusRequest;
import com.sargsoftech.sargcrm.dto.TaskCommentRequest;
import com.sargsoftech.sargcrm.dto.TaskCreateRequest;
import com.sargsoftech.sargcrm.dto.TaskStatusRequest;
import com.sargsoftech.sargcrm.security.UserPrincipal;
import com.sargsoftech.sargcrm.service.ProjectService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.CacheControl;
import org.springframework.http.ContentDisposition;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.bind.annotation.RequestPart;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;

@RestController
@RequestMapping("/api")
public class ProjectController {

    private final ProjectService projects;

    public ProjectController(ProjectService projects) {
        this.projects = projects;
    }

    @GetMapping("/projects")
    public List<ProjectResponses.Project> listProjects(@AuthenticationPrincipal UserPrincipal actor) {
        return projects.projects(actor);
    }

    @PostMapping("/projects")
    @ResponseStatus(HttpStatus.CREATED)
    public ProjectResponses.Project createProject(
            @Valid @RequestBody ProjectRequest request,
            @AuthenticationPrincipal UserPrincipal actor
    ) {
        return projects.createProject(request, actor);
    }

    @GetMapping("/projects/{projectId}")
    public ProjectResponses.Project project(
            @PathVariable String projectId,
            @AuthenticationPrincipal UserPrincipal actor
    ) {
        return projects.project(projectId, actor);
    }

    @PutMapping("/projects/{projectId}/status")
    public ProjectResponses.Project updateProjectStatus(
            @PathVariable String projectId,
            @Valid @RequestBody ProjectStatusRequest request,
            @AuthenticationPrincipal UserPrincipal actor
    ) {
        return projects.updateProjectStatus(projectId, request, actor);
    }

    @PutMapping("/projects/{projectId}/modules/{moduleId}/status")
    public ProjectResponses.Module updateModuleStatus(
            @PathVariable String projectId,
            @PathVariable String moduleId,
            @Valid @RequestBody ProjectModuleStatusRequest request,
            @AuthenticationPrincipal UserPrincipal actor
    ) {
        return projects.updateModuleStatus(projectId, moduleId, request, actor);
    }

    @GetMapping("/tasks")
    public List<ProjectResponses.Task> tasks(
            @RequestParam(required = false) String projectId,
            @AuthenticationPrincipal UserPrincipal actor
    ) {
        return projects.tasks(projectId, actor);
    }

    @PostMapping("/tasks")
    @ResponseStatus(HttpStatus.CREATED)
    public ProjectResponses.Task createTask(
            @Valid @RequestBody TaskCreateRequest request,
            @AuthenticationPrincipal UserPrincipal actor
    ) {
        return projects.createTask(request, actor);
    }

    @PutMapping("/tasks/{taskId}/status")
    public ProjectResponses.Task updateTaskStatus(
            @PathVariable String taskId,
            @Valid @RequestBody TaskStatusRequest request,
            @AuthenticationPrincipal UserPrincipal actor
    ) {
        return projects.updateTaskStatus(taskId, request, actor);
    }

    @GetMapping("/tasks/{taskId}/comments")
    public List<ProjectResponses.Comment> comments(
            @PathVariable String taskId,
            @AuthenticationPrincipal UserPrincipal actor
    ) {
        return projects.comments(taskId, actor);
    }

    @PostMapping("/tasks/{taskId}/comments")
    @ResponseStatus(HttpStatus.CREATED)
    public ProjectResponses.Comment addComment(
            @PathVariable String taskId,
            @Valid @RequestBody TaskCommentRequest request,
            @AuthenticationPrincipal UserPrincipal actor
    ) {
        return projects.addComment(taskId, request, actor);
    }

    @GetMapping("/daily-reports")
    public List<ProjectResponses.DailyReport> reports(
            @RequestParam(required = false) String projectId,
            @AuthenticationPrincipal UserPrincipal actor
    ) {
        return projects.reports(projectId, actor);
    }

    @PostMapping("/daily-reports")
    @ResponseStatus(HttpStatus.CREATED)
    public ProjectResponses.DailyReport createReport(
            @Valid @RequestBody DailyReportRequest request,
            @AuthenticationPrincipal UserPrincipal actor
    ) {
        return projects.createReport(request, actor);
    }

    @GetMapping("/projects/{projectId}/files")
    public List<ProjectFileResponse> projectFiles(
            @PathVariable String projectId,
            @AuthenticationPrincipal UserPrincipal actor
    ) {
        return projects.projectFiles(projectId, actor);
    }

    @PostMapping(value = "/projects/{projectId}/files", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    @ResponseStatus(HttpStatus.CREATED)
    public ProjectFileResponse uploadProjectFile(
            @PathVariable String projectId,
            @RequestPart("file") MultipartFile file,
            @AuthenticationPrincipal UserPrincipal actor
    ) {
        return projects.uploadProjectFile(projectId, file, actor);
    }

    @GetMapping("/tasks/{taskId}/files")
    public List<ProjectFileResponse> taskFiles(
            @PathVariable String taskId,
            @AuthenticationPrincipal UserPrincipal actor
    ) {
        return projects.taskFiles(taskId, actor);
    }

    @PostMapping(value = "/tasks/{taskId}/files", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    @ResponseStatus(HttpStatus.CREATED)
    public ProjectFileResponse uploadTaskFile(
            @PathVariable String taskId,
            @RequestPart("file") MultipartFile file,
            @AuthenticationPrincipal UserPrincipal actor
    ) {
        return projects.uploadTaskFile(taskId, file, actor);
    }

    @GetMapping("/daily-reports/{reportId}/files")
    public List<ProjectFileResponse> reportFiles(
            @PathVariable String reportId,
            @AuthenticationPrincipal UserPrincipal actor
    ) {
        return projects.reportFiles(reportId, actor);
    }

    @PostMapping(value = "/daily-reports/{reportId}/files", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    @ResponseStatus(HttpStatus.CREATED)
    public ProjectFileResponse uploadReportFile(
            @PathVariable String reportId,
            @RequestPart("file") MultipartFile file,
            @AuthenticationPrincipal UserPrincipal actor
    ) {
        return projects.uploadReportFile(reportId, file, actor);
    }

    @GetMapping("/files/{fileId}")
    public ResponseEntity<byte[]> downloadFile(
            @PathVariable String fileId,
            @AuthenticationPrincipal UserPrincipal actor
    ) {
        ProjectService.FileDownload file = projects.downloadFile(fileId, actor);
        return ResponseEntity.ok()
                .contentType(MediaType.parseMediaType(file.contentType()))
                .header(HttpHeaders.CONTENT_DISPOSITION,
                        ContentDisposition.attachment().filename(file.filename()).build().toString())
                .header("X-Content-Type-Options", "nosniff")
                .cacheControl(CacheControl.noStore())
                .body(file.content());
    }
}
