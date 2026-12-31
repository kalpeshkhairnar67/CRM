# Legacy SargCRM reference (names only, no data or secrets)

## Entities
- **Attendance**: user, date, loginTime, logoutTime, workHours, workedMinutes, overtime, status
- **AttendanceData**: workingDays, presentDays, paidLeaves, unpaidLeaves, overtimeHours
- **CalendarEvent**: id, title, date, isHoliday, eventType, type
- **Category**: id, name
- **ChatGroup**: id, name, members
- **ChatMessage**: id, sender, receiver, group, content, fileUrl, timestamp, parentMessage, status, type
- **CommonBaseModel**: id, isDeleted, isActive, createdDate, lastModifiedDate, createdBy, lastModifiedBy
- **CompanyAccount**: id, companyName, accountNumber, upiId, accountBalance, companyIncomes, companyExpenses, employees
- **CompanyEmployee**: id, employeeId, name, email, salary, companyAccount
- **CompanyExpense**: id, category, amount, paymentDateTime, paymentMode, companyAccount
- **CompanyIncome**: id, clientName, projectName, amount, advanceAmount, paymentDateTime, paymentMode, isAdvance, company
- **CompanyRevenue**: revenueId, transaction, customer, project, incomeCategory, purpose, amount
- **CompanyServices**: serviceid, serviceName
- **Complaint**: id, complaintType, subject, description, urgencyLevel, email, isAnonymous, submittedAt
- **Customer**: customerId, ownerFullName, businessName, email, phone, whatsappNumber, address, location, entityType, registrationNumber, scaleOfBusiness, servicesProvidedByEntity, servicesRequested, totalPayment, meetingDateTime, employeeId, employee, otp, otpGeneratedTime, otpExpiryTime, emailVerifiedWithOtp, leadStatus, declarationAccepted, priorityStatus, nextFollowUp, createdAt
- **DailyReport**: id, reportDate, user, project, modulesWorked, completedWork, inProgressWork, issues, nextDayPlan, remarks
- **EmployeeDetails**: id, user, employmentCategory, workLocation, supervisorName, reasonOfLeaving, eligibleForRehire
- **Event**: id, eventName, eventDate, eventTime, venue, eventBudget, seen, eventDescription, formattedTime
- **Expenditure**: id, transaction, category, employee, purpose, expenseAmount
- **Feedback**: id, fullName, jobTitle, department, date, currentProjectExperience, skillsUtilized, workloadManageable, overallSatisfaction, communicationEffectiveness, ideasWelcomed, feedbackFromManagers, accessToTraining, careerGrowthClear, likesMost, improvementSuggestions, managementSuggestions
- **FieldLink**: id, token, createdBy, executive, createdAt, usedAt, category
- **FieldRecord**: id, userId, customerName, phone, place, details, status, workType, company, purpose, budget, timeline, createdAt, sharedWith, filledBy, category, gpData
- **FinalJobApplication**: id, jobId, jobTitle, fullName, email, phone, gender, dateOfBirth, qualification, university, cgpa, skills, yearOfPassing, yearsOfExperience, resumeFileName, status, profileMatchPercentage, createdOn, resumeUploadedAt, source, interviewDate, interviewTime, interviewMode, interviewLinkOrLocation, interviewMailSentAt, hasRepliedToMail
- **FinanceCategory**: category_id, category_name, category_type
- **FinanceIncomeCategory**: id, incometype
- **HiringCandidateDocuments**: id, fileName, fileType, filePath, uploadStatus, candidate
- **HiringCandidateInterviewStatus**: id, round, rating, remark, selected, interviewDate, candidate
- **HiringCandidateProfile**: id, skills, education, experienceRelevant, experienceTotal, salaryCurrent, salaryExpected, extraInfo, location, linkedinProfile, resumePath, coverLetterPath, attachmentsPath, candidate
- **HiringJobApplication**: id, firstName, lastName, phoneNumber, emailId, gender, dataOfBirth, qualification, university, cgpa, yearOfPassing, yearOfExperience, resumeUrl
- **HiringJobTitle**: id, title
- **HiringSchedule**: id, subject, description, enterTime, enterDate, priority
- **Invoice**: id, invoiceNumber, customer, generatedDate
- **JobApplication**: id, jobId, jobtitle, firstName, lastName, emailId, phoneNumber, gender, dateOfBirth, qualification, university, cgpa, yearOfPassing, yearsOfExperience, resumeFile, createdOn, status, profileMatchPercentage
- **JobApplicationModified**: id, jobId, jobtitle, firstName, lastName, emailId, phoneNumber, gender, dateOfBirth, qualification, university, cgpa, yearOfPassing, yearsOfExperience, resumeFile, createdOn, status, profileMatchPercentage, fullName, jobPost, skills, resumeFileName, interviewDate, interviewTime, interviewMode, interviewLinkOrLocation, interviewMailSentAt, hasRepliedToMail, resumeUploadedAt, applicationSource, sentToAdmin, submittedToAdmin, approvedByAdmin, interviewStatuses, finalMailSent, finalJoiningDate
- **JobPost**: id, jobId, jobTitle, yearOfExperience, requiredSkills, jobDescription
- **Lead**: id, businessOwnerName, businessName, registrationType, categories, email, emailUsedOnce, emailVerifiedWithOtp, phone, phoneUsedOnce, whatsappNumber, companyAddress, registrationNumber, scaleOfBusiness, servicesProvidedByEntity, servicesRequested, employeeId, employee, otpGeneratedTime, otp, otpExpiryTime, createdAt, nextFollowUp, lastFollowUp, locationUrl, leadStatus, declarationAccepted
- **LeaveRequest**: leaveId, user, email, leaveType, fromDate, toDate, reason, status, firstname, lastname, appliedOn, seenByTL, tlStatus, seenByHR, leaveDays, requestedByRole, seenByAdmin, adminStatus, leavePaymentType, unpaidLeaveDays, notificationMessage, isSeenByEmployee, hrNotificationMessage, activeForHR, activeForAdmin
- **LinkedInJobApplication**: id, jobPost, fullName, email, phone, gender, dateOfBirth, qualification, cgpa, skills, passingYear, yearOfExperience, resumeFileName, status, interviewDate, interviewTime, interviewMode, interviewLinkOrLocation, interviewMailSentAt, hasRepliedToMail, resumeUploadedAt, profileMatchPercentage
- **LinkedInJobPost**: id, jobTitle, yearOfExperience, requiredSkills, jobDescription, createdAt
- **Notification**: id, message, type, recipient, project, task, leaveRequest, createdAt, readStatus, expiresAt
- **PDFProcessingResult**: id, savedCount, skippedCount, skippedTransactionIds
- **PaymentMode**: id, paymentType
- **Project**: id, pname, description, requirement, modules, finalBill, receviedAmount, totalAmount, paidAmount, status, remaining, customer, companyService, logo, leader, startDate, deadLineDate, acceptedDate, assignedTeamMembers, projectTasks
- **RejectedRevenue**: revenue, reason
- **Role**: id, name, description, users
- **Salary**: id, amount, paymentDateTime, paymentMode, employee, companyAccount
- **SalaryCalculation**: baseSalary, totalAllowances, grossSalary, totalDeductions, netSalary, workingDays, presentDays, paidLeaves, unpaidLeaves, overtimeHours, overtimeAmount, latePenalty, leaveDeduction
- **SalaryRecord**: id, employee, month, year, baseSalary, totalAllowances, grossSalary, totalDeductions, netSalary, workingDays, presentDays, paidLeaves, unpaidLeaves, overtimeHours, overtimeAmount, latePenalty, leaveDeduction, paid, paidDate, payslipPath, processedDate, processedBy, status, remarks
- **SalaryStructure**: id, employee, baseSalary, hra, conveyanceAllowance, medicalAllowance, specialAllowance, dearnessAllowance, bonus, pfDeduction, taxDeduction, professionalTax, tds, otherAllowances, otherDeductions, effectiveFrom, effectiveTo, isActive, createdAt, updatedAt, subtract, gross, deductions
- **SalesCampaign**: id, name, type, budget, startDate, endDate, description, goal, totalClicks, leadGenerated, customersConverted, salesLead, salesCustomer
- **SalesCustomer**: id, name, lastPurchaseDate, totalSpend, loyaltyStatus, priority, nextFollowUp, email, phone, company, interactions, campaign
- **SalesCustomerInteraction**: id, customer, type, notes, interactionDate
- **SalesData**: id, project, productName, month, actualSales, targetSales
- **SalesLead**: id, name, email, phone, source, accountHandler, status, nextFollowUp, campaign
- **Task**: id, title, description, assignedDate, dueDate, priority, status, assignedTo, projectId, isAccepted, verifiedBy, acceptedOn, ratingByTL, reviewByTL, verifiedByTL, completedOn, delayInDays, workingHours, estimatedHours, actualHours
- **Transaction**: id, description, amount, type, date, balance, debit, credit, transcationId, chequeNo, utrNo, processed, project, paymentMode, category
- **User**: id, username, email, password, profilePictureUrl, groups
- **UserPrincipal**: id, user
- **Users**: firstname, lastname, address, mobile, email, gender, age, birthDate, joiningDate, bloodGroup, maritalStatus, designation, department, experience, degree, certificate, skill, argentContect, salary, profilePath, resumePath, roles, internshipStatus, teamLeader, isAssignedOnProject, username, password, ledProjects, teamProjects, payrollStatus, totallevaes, takenleaves, balanceleave, active, assignedTasks
- **WorkSession**: id, userId, checkIn, checkOut, autoClosed

## Routes
### AdminLeaveController
- PUT /Sarg/api/user/admin/approve-hr-leave/{leaveId}
- PUT /Sarg/api/user/admin/reject-hr-leave/{leaveId}
- GET /Sarg/api/user/admin/hr-leave-requests
- PUT /Sarg/api/user/admin/hr-leave/{leaveId}/status
- GET /Sarg/api/user/admin/leaves/pending
- PUT /Sarg/api/user/admin/leave/reactivate/{leaveId}
### ApprovalRequestController
- POST /Sarg/api/user/approval/send-approval-request
- GET /Sarg/api/user/approval/handle
- POST /Sarg/api/user/approval/upload-resume
- GET /Sarg/api/user/approval/download
- GET /Sarg/api/user/approval/find-resume/{CandidateId}
- DELETE /Sarg/api/user/approval/delete-resume/{candidateId}
### AttendancesController
- GET /Sarg/api/user/attendance/reports/{userId}
- GET /Sarg/api/user/attendance/user/{userId}/range
- GET /Sarg/api/user/attendance/monthly
- GET /Sarg/api/user/attendance/reports/pdf
- GET /Sarg/api/user/attendance/yearly
- GET /Sarg/api/user/attendance/login-count/today
- GET /Sarg/api/user/attendance/overview
- GET /Sarg/api/user/attendance/attendance/weekly
- GET /Sarg/api/user/attendance/monthly-summary/employee
### CalendarController
- POST /Sarg/api/user/calendar/generate/{year}
- GET /Sarg/api/user/calendar/year/{year}
- GET /Sarg/api/user/calendar/daily/{date}
- GET /Sarg/api/user/calendar/birthdays
- GET /Sarg/api/user/calendar/birthdays/{date}
- GET /Sarg/api/user/calendar/all
### CategoryController
- GET /Sarg/api/user/categories
- POST /Sarg/api/user/categories/add-categories
- DELETE /Sarg/api/user/categories/delete-categories/{id}
### ChatGroupController
- POST /Sarg/api/user/group/create-grp
- GET /Sarg/api/user/group/{id}
- POST /Sarg/api/user/group/{groupId}/members/{userId}
- GET /Sarg/api/user/group/{groupId}/members
- GET /Sarg/api/user/group/{groupId}/members/{userId}
- DELETE /Sarg/api/user/group/delete/{id}
- DELETE /Sarg/api/user/group/removeMember
- PUT /Sarg/api/user/group/updateGroup
### ChatMessageController
- WS /Sarg/api/user/message/chat.sendMessage
- POST /Sarg/api/user/message/private-msg
- GET /Sarg/api/user/message/private
- PUT /Sarg/api/user/message/{id}/status
- GET /Sarg/api/user/message/users-with-latest-message/{userId}
- POST /Sarg/api/user/message/reply
- DELETE /Sarg/api/user/message/delete/{messageId}
- POST /Sarg/api/user/message/group
- GET /Sarg/api/user/message/group
- POST /Sarg/api/user/message/forward
- POST /Sarg/api/user/message/send-file
### CompanyAccountController
- POST /Sarg/api/user/account/create
- GET /Sarg/api/user/account/all
- GET /Sarg/api/user/account/get/{id}
- GET /Sarg/api/user/account/{accountNumber}
- GET /Sarg/api/user/account/upi/{upiId}
- PUT /Sarg/api/user/account/update/{id}
- DELETE /Sarg/api/user/account/delete/{id}
- GET /Sarg/api/user/account/check-balance
- GET /Sarg/api/user/account/{companyId}/transactions
### CompanyEmployeeController
- POST /Sarg/api/user/employee/create
- GET /Sarg/api/user/employee/get-all
- GET /Sarg/api/user/employee/{id}
- PUT /Sarg/api/user/employee/update/{id}
- DELETE /Sarg/api/user/employee/delete/{id}
### CompanyExpenseController
- POST /Sarg/api/user/expenses/pay
- GET /Sarg/api/user/expenses/by-category
- GET /Sarg/api/user/expenses/monthly-expenses
- GET /Sarg/api/user/expenses/yearly-expenses
### CompanyIncomeController
- POST /Sarg/api/user/income/client-payment/{companyAccountId}
- GET /Sarg/api/user/income/monthly-income
- GET /Sarg/api/user/income/yearly-income
- POST /Sarg/api/user/income/add-payment
- GET /Sarg/api/user/income/get-all-advance-payments
- GET /Sarg/api/user/income/advance-payments/{companyId}
### CompanyServicesController
- POST /Sarg/api/user/cserv/add-company-services
- GET /Sarg/api/user/cserv/fetch-services
### ComplaintController
- POST /Sarg/api/user/complaints/submit
- GET /Sarg/api/user/get-all-complaints
- GET /Sarg/api/user/get-by-id-complaints/{id}
- PUT /Sarg/api/user/update-complaints/{id}
- DELETE /Sarg/api/user/delete-complaints/{id}
### CrmMailController
- GET /Sarg/api/mail/people
- POST /Sarg/api/mail/send
### CustomerController
- POST /Sarg/api/user/cust/add
- GET /Sarg/api/user/cust/get-customer
- GET /Sarg/api/user/cust/remaining-amount-cust
- GET /Sarg/api/user/cust/invoice/{customerId}
- GET /Sarg/api/user/cust/outstanding
- POST /Sarg/api/user/cust/send-otp
- POST /Sarg/api/user/cust/verify-otp
- POST /Sarg/api/user/cust/create-new-customer
- GET /Sarg/api/user/cust/get-all-customer
- GET /Sarg/api/user/cust/getcustomerbyid/{id}
- PUT /Sarg/api/user/cust/update-customer/{id}
- DELETE /Sarg/api/user/cust/delete-customer/{id}
### CustomerReportController
- GET /Sarg/api/user/customer/pdf
- GET /Sarg/api/user/customer/pdf/{id}
### DailyReportsController
- POST /Sarg/api/user/daily-report/submit
- GET /Sarg/api/user/daily-report/GetReports/{userId}
- GET /Sarg/api/user/daily-report/user/{userId}/date/{date}
- GET /Sarg/api/user/daily-report/date/{date}
- GET /Sarg/api/user/daily-report/user/{userId}/month/{year}/{month}
- GET /Sarg/api/user/daily-report/reports/{id}
### EmployeeController
- POST /Sarg/api/user/employee/apply-leave
- GET /Sarg/api/user/employee/leaves/{userId}
- GET /Sarg/api/user/employee/leave-balance/{userId}
- GET /Sarg/api/user/employee/profile/{userId}
- GET /Sarg/api/user/employee/leave-count/{userId}/{month}/{year}
- GET /Sarg/api/user/employee/leaves/notifications/{userId}
- PUT /Sarg/api/user/employee/leaves/notifications/seen/{leaveId}
- GET /Sarg/api/user/employee/leaves/summary/{userId}
### EmployeeSalaryController
- POST /Sarg/api/user/salary/process/{userId}/{monthNumber}/{year}
- PUT /Sarg/api/user/salary/pay/{recordId}
- POST /Sarg/api/user/salary/structure
- GET /Sarg/api/user/salary/slip/{userId}/{monthNumber}/{year}
- GET /Sarg/api/user/salary/processed
- GET /Sarg/api/user/salary/paid
### EventController
- POST /Sarg/api/user/add-event
- GET /Sarg/api/user/get-all-event
- GET /Sarg/api/user/get-by-event-id/{id}
- GET /Sarg/api/user/events-by-date
- PUT /Sarg/api/user/update-event/{id}
- DELETE /Sarg/api/user/delete-event/{id}
- GET /Sarg/api/user/notification/today
- PUT /Sarg/api/user/notification/seen/{id}
### ExpenditureController
- POST /Sarg/api/user/expense/expenses/save
- POST /Sarg/api/user/expense/hr-exp-add
- PUT /Sarg/api/user/expense/hr-exp-update
- DELETE /Sarg/api/user/expense/hr-exp-delete/{id}
- GET /Sarg/api/user/expense/category-wise-exp
- GET /Sarg/api/user/expense/yearwise-category-exp-percentage
- GET /Sarg/api/user/expense/yearwise-category-exp
- GET /Sarg/api/user/expense/monthly-expense
- GET /Sarg/api/user/expense/month-report
- GET /Sarg/api/user/expense/year-report
- GET /Sarg/api/user/expense/year-report/pdf
- GET /Sarg/api/user/expense/category-wise-exp/pdf
- GET /Sarg/api/user/expense/yearwise-category-exp/pdf
- GET /Sarg/api/user/expense/month-report/pdf
### FeedbackController
- POST /Sarg/api/user/submit-feedback
- GET /Sarg/api/user/all-feedback
- GET /Sarg/api/user/get-id/{id}
- PUT /Sarg/api/user/update-feedback/{id}
- DELETE /Sarg/api/user/delete-feedback/{id}
### FieldController
- GET /Sarg/api/field/me
- GET /Sarg/api/field/gp
- POST /Sarg/api/field/add
- POST /Sarg/api/field/share/{id}
- POST /Sarg/api/field/link
- GET /Sarg/api/field/today
### FieldLinkController
- GET /Sarg/api/user/field-link/{token}
- POST /Sarg/api/user/field-link/{token}
### FinalJobApplicationController
- GET /Sarg/api/user/final-job-applications/all
- GET /Sarg/api/user/final-job-applications/status/{status}
- GET /Sarg/api/user/final-job-applications/app-find-by/{id}
- GET /Sarg/api/user/final-job-applications/with-rounds/{id}
- GET /Sarg/api/user/final-job-applications/find-all
- GET /Sarg/api/user/final-job-applications/preview/{candidateId}
- GET /Sarg/api/user/final-job-applications/job-posts/available
- GET /Sarg/api/user/final-job-applications/select-intern-candidates
### FinanceCategoryController
- POST /Sarg/api/user/finance/add-category
- GET /Sarg/api/user/finance/view-category
- PUT /Sarg/api/user/finance/updateCategory/{id}
- DELETE /Sarg/api/user/finance/deleteCategory/{id}
- GET /Sarg/api/user/finance/viewCategory/{id}
- GET /Sarg/api/user/finance/income-category
- POST /Sarg/api/user/finance/add-income-category
- PUT /Sarg/api/user/finance/update-income/{id}
- DELETE /Sarg/api/user/finance/delete-income/{id}
- GET /Sarg/api/user/finance/get-income/{id}
### HiringCandidateDocumentsController
- POST /Sarg/api/user/documents/upload
- GET /Sarg/api/user/documents/find/{candidateId}
- PUT /Sarg/api/user/documents/update-status/{documentId}
- DELETE /Sarg/api/user/documents/delete/{documentId}
- GET /Sarg/api/user/documents/download/{id}
### HiringCandidateInterviewStatusController
- POST /Sarg/api/user/interview-status/result/{candidateId}/{roundName}/{status}
- GET /Sarg/api/user/interview-status/all-rounds/{candidateId}
- GET /Sarg/api/user/interview-status/get-all
- PUT /Sarg/api/user/interview-status/status/{id}
- DELETE /Sarg/api/user/interview-status/delete/{id}
- DELETE /Sarg/api/user/interview-status/interview/delete-all-rounds/{candidateId}
- GET /Sarg/api/user/interview-status/candidates/cleared-all-rounds/count
- POST /Sarg/api/user/interview-status/send-to-admin/{candidateId}
- GET /Sarg/api/user/interview-status/admin/candidate-interview/{candidateId}
- GET /Sarg/api/user/interview-status/fetch-all-sent-to-admin
- PUT /Sarg/api/user/interview-status/admin/decision/{candidateId}
- GET /Sarg/api/user/interview-status/admin/all-submitted
- GET /Sarg/api/user/interview-status/submitted-find-by/{candidateId}
- GET /Sarg/api/user/interview-status/admin/approved
- GET /Sarg/api/user/interview-status/admin/rejected
- GET /Sarg/api/user/interview-status/hr/result/{candidateId}
- GET /Sarg/api/user/interview-status/approved
- POST /Sarg/api/user/interview-status/final-congratulation/{candidateId}
### HiringCandidateProfileController
- POST /Sarg/api/user/profile/create/{candidateId}
- GET /Sarg/api/user/profile/find/{candidateId}
- GET /Sarg/api/user/profile/find-all
- PUT /Sarg/api/user/profile/update/{candidateId}
- DELETE /Sarg/api/user/profile/delete/{candidateId}
- POST /Sarg/api/user/profile/{candidateId}/upload/{type}
- GET /Sarg/api/user/profile/{candidateId}/download/{type}
- DELETE /Sarg/api/user/profile/{candidateId}/delete/{type}
- GET /Sarg/api/user/profile/download-all-doc/{condidateId}
### HiringJobTitleController
- GET /Sarg/api/user/find-all-job-title
### HiringScheduleController
- POST /Sarg/api/user/schedules/save
- GET /Sarg/api/user/schedules/get-all
- GET /Sarg/api/user/schedules/get-by/{id}
- GET /Sarg/api/user/schedules/find-by-date/{enterDate}
- PUT /Sarg/api/user/schedules/update/{id}
- PUT /Sarg/api/user/schedules/priority/{id}
- DELETE /Sarg/api/user/schedules/delete/{id}
### HomeController
- POST /Sarg/api/user/file/upload
- GET /Sarg/api/user/file/summary
- GET /Sarg/api/user/file/summary/{year}
### HrController
- GET /Sarg/api/user/hr/hr/notifications
- GET /Sarg/api/user/hr/leave-requests
- PUT /Sarg/api/user/hr/mark-seen/{leaveId}
- PUT /Sarg/api/user/hr/update-status/{leaveId}
- GET /Sarg/api/user/hr/leave-requests/{userId}
- GET /Sarg/api/user/hr/leaves/by-date
- GET /Sarg/api/user/hr/leaves/by-month
- GET /Sarg/api/user/hr/leaves/by-year
- GET /Sarg/api/user/hr/approved/month
- GET /Sarg/api/user/hr/approved/year
- GET /Sarg/api/user/hr/leaves/by-user-month
- POST /Sarg/api/user/hr/apply-leave
- GET /Sarg/api/user/hr/hr/leave-notifications
- PUT /Sarg/api/user/hr/hr/seen/{leaveId}
- GET /Sarg/api/user/hr/leaves/hr-notifications/{userId}
- PUT /Sarg/api/user/hr/leaves/hr-notifications/seen/{leaveId}
- GET /Sarg/api/user/hr/hr/leaves/pending
- PUT /Sarg/api/user/hr/hr/leave/reactivate/{leaveId}
### JobApplicationController
- POST /Sarg/api/user/application/fetch_store
- GET /Sarg/api/user/application/find-all-candidate
### JobPostController
- GET /Sarg/api/user/jobpost/test-api
- POST /Sarg/api/user/jobpost/fetch-and-save
- GET /Sarg/api/user/jobpost/find-all-post
- GET /Sarg/api/user/jobpost/find-job-post/{id}
- DELETE /Sarg/api/user/jobpost/delete-all-job-post
- DELETE /Sarg/api/user/jobpost/delete/{id}
- GET /Sarg/api/user/jobpost/stats
### LeadController
- POST /Sarg/api/user/send-otp
- POST /Sarg/api/user/verify-otp
- POST /Sarg/api/user/save-lead
- PUT /Sarg/api/user/lead/convert/{leadId}
- GET /Sarg/api/user/dashboard/monthly-stats-by-date
- PUT /Sarg/api/user/update-lead/{id}
- POST /Sarg/api/user/leads/follow-up/{id}
- GET /Sarg/api/user/leads/followups/upcoming
- GET /Sarg/api/user/employee/{employeeId}
- GET /Sarg/api/user/get-all-lead
- GET /Sarg/api/user/get-by-id/{id}
- GET /Sarg/api/user/osm-search
- GET /Sarg/api/user/get-by-name
- GET /Sarg/api/user/get-by-date
- GET /Sarg/api/user/user/employee/{employeeId}
- GET /Sarg/api/user/total-counts
- DELETE /Sarg/api/user/delete-by-id/{id}
### LeadReportController
- GET /Sarg/api/user/report/{id}
- GET /Sarg/api/user/lead/pdf
### LeaveController
- GET /Sarg/api/user/leaves/export/pdf/all
- GET /Sarg/api/user/leaves/export/pdf
- GET /Sarg/api/user/leaves/export/pdf/month
- GET /Sarg/api/user/leaves/export/pdf/year
- GET /Sarg/api/user/leaves/export/pdf/employee
- GET /Sarg/api/user/leaves/export/pdf/employee/month
- GET /Sarg/api/user/leaves/export/pdf/employee/year
### LeaveGuard$Who
- GET /Sarg/api/leaveguard/summary
- GET /Sarg/api/leaveguard/me
### LeaveSummaryController
- GET /Sarg/api/work/leave-summary
### LinkedInJobController
- POST /Sarg/api/user/link/applications/{jobId}
- GET /Sarg/api/user/link/find-all
- GET /Sarg/api/user/link/status/{status}
- GET /Sarg/api/user/link/application/{id}
- DELETE /Sarg/api/user/link/application-delete/{id}
- POST /Sarg/api/user/link/job-posts
- GET /Sarg/api/user/link/find-all-jobs
- GET /Sarg/api/user/link/get-post-by-id/{id}
- PUT /Sarg/api/user/link/update-job-post/{id}
- DELETE /Sarg/api/user/link/delete-job-post/{id}
- POST /Sarg/api/user/link/send/{applicationId}
- GET /Sarg/api/user/link/confirm
- GET /Sarg/api/user/link/delete
- GET /Sarg/api/user/link/recent-activity
- GET /Sarg/api/user/link/linkedin-job-application/count
- GET /Sarg/api/user/link/count/linkedin/gender-wise
- GET /Sarg/api/user/link/gender-count
- GET /Sarg/api/user/link/linkedin-job-post/count
### Logincontroller
- POST /Sarg/api/users/pass/login
- POST /Sarg/api/users/pass/logout
- GET /Sarg/api/users/pass/attendance-summary
### NotificationController
- GET /Sarg/api/user/notifications/user/{userId}/today
- GET /Sarg/api/user/notifications/user/{userId}
- GET /Sarg/api/user/notifications/by-user-and-date/{userId}/{date}
- PUT /Sarg/api/user/notifications/notifications/read/{notificationId}
- GET /Sarg/api/user/notifications/getByIdNote/{notificationId}
### PasswordResetController
- POST /Sarg/api/users/pass/reset
### ProjectController
- POST /Sarg/api/user/project/assign-to-leader
- PUT /Sarg/api/user/project/{projectId}/assign-members
- PUT /Sarg/api/user/project/{projectId}/remove-members
- GET /Sarg/api/user/project/get-project
- GET /Sarg/api/user/project/getbyproject/{id}
- GET /Sarg/api/user/project/incomplete-payment-list
- GET /Sarg/api/user/project/full-payment
- GET /Sarg/api/user/project/partial-payment
- PUT /Sarg/api/user/project/{projectId}/accept/{leaderId}
- PUT /Sarg/api/user/project/{projectId}/complete/{leaderId}
- GET /Sarg/api/user/project/summary
- GET /Sarg/api/user/project/stats
- GET /Sarg/api/user/project/get-by-leader/{leaderId}
- GET /Sarg/api/user/project/team-leaders/{leaderId}/status
- GET /Sarg/api/user/project/pdf/{projectId}
- GET /Sarg/api/user/project/upcoming-project-deadlines/{teamLeaderId}
### RevenueController
- POST /Sarg/api/user/revenue/revenue-add-batch
- GET /Sarg/api/user/revenue/month
- GET /Sarg/api/user/revenue/year
- GET /Sarg/api/user/revenue/project-wise
- GET /Sarg/api/user/revenue/advance
- GET /Sarg/api/user/revenue/monthly-revenue
- GET /Sarg/api/user/revenue/monthly-revenue-desc
- GET /Sarg/api/user/revenue/revenue/monthly-desc/pdf
- GET /Sarg/api/user/revenue/revenue/projectwise/pdf
- GET /Sarg/api/user/revenue/revenue/month-summary/pdf
- GET /Sarg/api/user/revenue/advance/pdf
- GET /Sarg/api/user/revenue/yearly-category-income
### RoleController
- POST /Sarg/api/user/roles/save
- GET /Sarg/api/user/roles/Find
- GET /Sarg/api/user/roles/{id}
- GET /Sarg/api/user/roles/name/{name}
- PUT /Sarg/api/user/roles/update/{id}
- DELETE /Sarg/api/user/roles/delete/{id}
### SalaryController
- POST /Sarg/api/user/salary/pay
- GET /Sarg/api/user/salary/all-transaction
- GET /Sarg/api/user/salary/{id}
- GET /Sarg/api/user/salary/transactions/by-date
- GET /Sarg/api/user/salary/transactions/{employeeId}
- GET /Sarg/api/user/salary/expenses/all
### SalesCampaignController
- POST /Sarg/api/user/campaign/create-campaign
- GET /Sarg/api/user/campaign/get-all
- GET /Sarg/api/user/campaign/{id}
- PUT /Sarg/api/user/campaign/update/{id}
- DELETE /Sarg/api/user/campaign/delete/{id}
- POST /Sarg/api/user/campaign/{sales_campaignId}/add-lead/{sales_leadId}
- POST /Sarg/api/user/campaign/convert-lead/{salesLeadId}
- POST /Sarg/api/user/campaign/{id}/click
- GET /Sarg/api/user/campaign/{id}/ctr
- GET /Sarg/api/user/campaign/{id}/conversion-rate
- GET /Sarg/api/user/campaign/{id}/roi
- GET /Sarg/api/user/campaign/percentage-by-type
### SalesCustomerController
- POST /Sarg/api/user/customer/create
- GET /Sarg/api/user/customer/get-all
- GET /Sarg/api/user/customer/{id}
- PUT /Sarg/api/user/customer/update/{id}
- DELETE /Sarg/api/user/customer/delete/{id}
- POST /Sarg/api/user/customer/{customerId}/interaction
- GET /Sarg/api/user/customer/get-interaction/{customerId}
### SalesDataController
- GET /Sarg/api/user/sales
- GET /Sarg/api/user/sales/{id}
- POST /Sarg/api/user/sales
- PUT /Sarg/api/user/sales/{id}
- DELETE /Sarg/api/user/sales/{id}
- GET /Sarg/api/user/sales/project/{projectId}/ratio
### SalesLeadController
- POST /Sarg/api/user/sales-lead/save-lead
- GET /Sarg/api/user/sales-lead/get-all
- GET /Sarg/api/user/sales-lead/{id}
- PUT /Sarg/api/user/sales-lead/update/{id}
- DELETE /Sarg/api/user/sales-lead/delete/{id}
- GET /Sarg/api/user/sales-lead/by-date
- GET /Sarg/api/user/sales-lead/count-by-source
### TaskController
- POST /Sarg/api/user/Task/create
- GET /Sarg/api/user/Task/userwithid/{userId}
- PUT /Sarg/api/user/Task/accept/{taskId}
- PUT /Sarg/api/user/Task/complete/{taskId}
- GET /Sarg/api/user/Task/user-report/{userId}
- GET /Sarg/api/user/Task/performance/{userId}
- GET /Sarg/api/user/Task/all
- POST /Sarg/api/user/Task/verify/{taskId}
- GET /Sarg/api/user/Task/best-employees
- GET /Sarg/api/user/Task/performance/monthly
- GET /Sarg/api/user/Task/userTask/{userId}
- GET /Sarg/api/user/Task/taskuser/{userId}/summary
- GET /Sarg/api/user/Task/{userId}/tasks-by-date
- GET /Sarg/api/user/Task/monthly/{userId}
- GET /Sarg/api/user/Task/getByTask/{taskId}
- GET /Sarg/api/user/Task/summary/{teamLeaderId}
- GET /Sarg/api/user/Task/project-health/{teamLeaderId}
- GET /Sarg/api/user/Task/upcoming-deadlines/{teamLeaderId}
- PUT /Sarg/api/user/Task/{taskId}/verify
- PUT /Sarg/api/user/Task/{taskId}/reject
- GET /Sarg/api/user/Task/report
- GET /Sarg/api/user/Task/report/pdf
### TeamDataController
- GET /Sarg/api/work/data
- POST /Sarg/api/work/data
- POST /Sarg/api/work/data/setup
- POST /Sarg/api/work/data/share
### TeamLeaderController
- GET /Sarg/api/user/tl/notifications
- POST /Sarg/api/user/tl/mark-seen/{leaveId}
- PUT /Sarg/api/user/tl/approve/{leaveId}
- PUT /Sarg/api/user/tl/reject/{leaveId}
### TestController
- GET /Sarg/api/user/attendance/monthly-summary/{monthYear}
- GET /Sarg/api/user/attendance/generate-all-pdf/{monthYear}
- GET /Sarg/api/user/attendance/monthly-summary/pdf/{monthYear}
### TransactionController
- GET /Sarg/api/user/transaction/get-transaction-list
- GET /Sarg/api/user/transaction/exp-transaction-list
- DELETE /Sarg/api/user/transaction/delete/{id}
- GET /Sarg/api/user/transaction/running-balance/total
### UserController
- POST /Sarg/api/user/userid/create
- GET /Sarg/api/user/userid/byid/{id}
- GET /Sarg/api/user/userid/all
- PUT /Sarg/api/user/userid/updatebyid/{id}
- DELETE /Sarg/api/user/userid/deletebyid/{id}
- POST /Sarg/api/user/userid/upload/{userId}
- GET /Sarg/api/user/userid/view/{fileName}
- GET /Sarg/api/user/userid/get/{userId}
- PUT /Sarg/api/user/userid/update/profile/{userId}
- DELETE /Sarg/api/user/userid/delete/profile/{userId}
### UserDetailsController
- POST /Sarg/api/user/register
- GET /Sarg/api/user/list
- GET /Sarg/api/user/profile/{filename:.+}
- GET /Sarg/api/user/getbyUserId/{id}
- GET /Sarg/api/user/user-image/{filename:.+}
- GET /Sarg/api/user/resume/{filename:.+}
- GET /Sarg/api/user/team
- PUT /Sarg/api/user/updatebyuserId/{userId}
- DELETE /Sarg/api/user/deleteByUserId/{userId}
- GET /Sarg/api/user/team-leaders
- GET /Sarg/api/user/{userId}/profile
- GET /Sarg/api/user/{userId}/performance
- GET /Sarg/api/user/users/gender-count
- GET /Sarg/api/user/counts
- GET /Sarg/api/user/assigned-team-members/{teamLeaderId}
- GET /Sarg/api/user/{userId}/verification-form
- POST /Sarg/api/user/{userId}/verification-pdf
- GET /Sarg/api/user/profile-picture/{userId}
- GET /Sarg/api/user/fetch-resume/{userId}
### WorkSessionController
- GET /Sarg/api/work/me
- POST /Sarg/api/work/check-in
- POST /Sarg/api/work/check-out
- GET /Sarg/api/work/report
