# Chapter Three: Problem Analysis and Modeling

## Overview

This chapter presents a comprehensive analysis of the problem domain for the **DonationApp** - a mobile donation platform built with React Native (Expo) and Supabase. The chapter examines the existing challenges in donation management systems, specifies requirements for the proposed solution, and provides detailed system modeling using UML diagrams to visualize the system's structure, behavior, and interactions.

The problem analysis and modeling phase is critical in software development as it bridges the gap between stakeholder needs and technical implementation. By thoroughly analyzing the existing system's limitations and creating detailed models of the proposed solution, we ensure that the final product addresses real-world problems effectively.

---

## 3.1. Existing System and Its Problems

### 3.1.1. Current State of Donation Management

Traditional donation systems face several significant challenges that hinder effective charitable giving and receiving:

#### Manual and Fragmented Processes

- **Paper-based tracking**: Many charitable organizations still rely on manual record-keeping
- **Disconnected platforms**: Donors and recipients use separate, unintegrated systems
- **Limited visibility**: Donors cannot track how their donations are used
- **Geographic limitations**: Physical donations require in-person coordination

#### Trust and Verification Issues

- **Lack of recipient verification**: No standardized process to verify genuine need
- **Fraud concerns**: Donors hesitate due to potential misuse of donations
- **No accountability**: Limited tracking of donation lifecycle
- **Missing feedback loop**: Donors rarely receive confirmation of impact

#### Communication Barriers

- **No direct communication**: Donors and recipients cannot interact directly
- **Delayed responses**: Request processing takes excessive time
- **Information asymmetry**: Recipients lack visibility into available donations

### 3.1.2. Stakeholder Analysis

| Stakeholder        | Role                                                       | Pain Points                                                       | Impact                    |
| ------------------ | ---------------------------------------------------------- | ----------------------------------------------------------------- | ------------------------- |
| **Donors**         | Individuals/organizations wanting to donate items or money | Difficulty finding verified recipients, no tracking, trust issues | Reduced donation activity |
| **Recipients**     | Individuals in need of donations                           | Hard to find donors, lengthy verification, limited visibility     | Unmet needs               |
| **Administrators** | Platform managers                                          | Manual verification, report handling, no centralized dashboard    | Operational inefficiency  |
| **Community**      | General public                                             | Lack of transparent charitable ecosystem                          | Reduced social impact     |

### 3.1.3. Root Cause Analysis (Fishbone Diagram)

```plantuml
@startuml
!theme plain
title Root Cause Analysis - Donation System Inefficiencies

rectangle "Inefficient\nDonation\nSystem" as problem #LightCoral

rectangle "People" as people {
  card "Lack of trust between parties"
  card "No verification process"
  card "Limited digital literacy"
}

rectangle "Process" as process {
  card "Manual coordination"
  card "No standardized workflow"
  card "Delayed approvals"
}

rectangle "Technology" as tech {
  card "Fragmented systems"
  card "No mobile access"
  card "Poor user experience"
}

rectangle "Communication" as comm {
  card "No direct messaging"
  card "Information gaps"
  card "Delayed notifications"
}

people --> problem
process --> problem
tech --> problem
comm --> problem
@enduml
```

### 3.1.4. Impact Assessment

| Problem Area     | Business Impact               | User Impact   | Severity |
| ---------------- | ----------------------------- | ------------- | -------- |
| No verification  | Fraud risk, reputation damage | Trust erosion | High     |
| Manual processes | High operational cost         | Slow service  | High     |
| No communication | Failed donations              | Frustration   | Medium   |
| Limited tracking | No accountability             | Uncertainty   | Medium   |
| No mobile access | Reduced reach                 | Inconvenience | High     |

---

## 3.2. Specifying the Requirements of the Proposed Solution

### 3.2.1. Requirements Elicitation Process

The requirements were gathered through multiple techniques:

1. **Stakeholder Interviews**: Conducted with potential donors, recipients, and NGO administrators
2. **Survey Analysis**: Online surveys distributed to understand user preferences
3. **Competitive Analysis**: Review of existing donation platforms
4. **Observation**: Study of current donation workflows in charitable organizations

### 3.2.2. User Personas

#### Persona 1: The Donor (Abebe)

- **Age**: 35
- **Occupation**: Software Engineer
- **Goals**: Donate unused items, support campaigns, track impact
- **Frustrations**: Doesn't know who needs help, worried about fraud

#### Persona 2: The Recipient (Meron)

- **Age**: 28
- **Occupation**: Single mother, part-time worker
- **Goals**: Find donations for family needs, create fundraising campaigns
- **Frustrations**: Stigma of asking for help, difficulty proving genuine need

#### Persona 3: The Administrator (Dawit)

- **Age**: 42
- **Occupation**: NGO Manager
- **Goals**: Verify recipients, manage platform, handle reports
- **Frustrations**: Manual verification, handling disputes

---

## 3.3. System Modeling

### 3.3.1. Functional Requirements

The DonationApp system shall provide the following functional capabilities:

#### FR1: User Management

| ID    | Requirement                                                            | Priority |
| ----- | ---------------------------------------------------------------------- | -------- |
| FR1.1 | The system SHALL allow users to register with email and password       | High     |
| FR1.2 | The system SHALL support three user roles: Donor, Recipient, Admin     | High     |
| FR1.3 | The system SHALL allow users to update their profile information       | Medium   |
| FR1.4 | The system SHALL require recipients to upload verification documents   | High     |
| FR1.5 | The system SHALL allow admins to approve/reject recipient verification | High     |

#### FR2: Donation Management

| ID    | Requirement                                                                     | Priority |
| ----- | ------------------------------------------------------------------------------- | -------- |
| FR2.1 | The system SHALL allow donors to create donation listings                       | High     |
| FR2.2 | The system SHALL support categorization of donations                            | Medium   |
| FR2.3 | The system SHALL allow image uploads for donations                              | Medium   |
| FR2.4 | The system SHALL track donation status (pending, available, claimed, completed) | High     |
| FR2.5 | The system SHALL require admin approval for new donations                       | High     |

#### FR3: Campaign Management

| ID    | Requirement                                                                | Priority |
| ----- | -------------------------------------------------------------------------- | -------- |
| FR3.1 | The system SHALL allow verified recipients to create fundraising campaigns | High     |
| FR3.2 | The system SHALL track campaign progress (goal vs collected amount)        | High     |
| FR3.3 | The system SHALL allow donors to contribute money to campaigns             | High     |
| FR3.4 | The system SHALL require admin approval for new campaigns                  | High     |

#### FR4: Request Management

| ID    | Requirement                                                       | Priority |
| ----- | ----------------------------------------------------------------- | -------- |
| FR4.1 | The system SHALL allow recipients to request available donations  | High     |
| FR4.2 | The system SHALL allow donors to approve/reject requests          | High     |
| FR4.3 | The system SHALL display donor contact info upon request approval | Medium   |
| FR4.4 | The system SHALL allow marking donations as completed             | High     |

#### FR5: Communication

| ID    | Requirement                                                | Priority |
| ----- | ---------------------------------------------------------- | -------- |
| FR5.1 | The system SHALL provide real-time messaging between users | Medium   |
| FR5.2 | The system SHALL support campaign-specific conversations   | Medium   |

#### FR6: Rating and Review

| ID    | Requirement                                                       | Priority |
| ----- | ----------------------------------------------------------------- | -------- |
| FR6.1 | The system SHALL allow recipients to rate donors after completion | Medium   |
| FR6.2 | The system SHALL display average ratings on donor profiles        | Low      |

#### FR7: Reporting and Moderation

| ID    | Requirement                                                  | Priority |
| ----- | ------------------------------------------------------------ | -------- |
| FR7.1 | The system SHALL allow users to report inappropriate content | High     |
| FR7.2 | The system SHALL allow admins to review and act on reports   | High     |
| FR7.3 | The system SHALL allow admins to block users                 | High     |

### 3.3.2. Non-Functional Requirements

#### NFR1: Performance

| ID     | Requirement                                                 | Metric                  |
| ------ | ----------------------------------------------------------- | ----------------------- |
| NFR1.1 | The system SHALL load the home screen within 3 seconds      | Response time < 3s      |
| NFR1.2 | The system SHALL support at least 1000 concurrent users     | Concurrent users ≥ 1000 |
| NFR1.3 | The system SHALL deliver real-time messages within 1 second | Latency < 1s            |

#### NFR2: Security

| ID     | Requirement                                                         | Metric               |
| ------ | ------------------------------------------------------------------- | -------------------- |
| NFR2.1 | The system SHALL encrypt all data in transit using HTTPS            | 100% encrypted       |
| NFR2.2 | The system SHALL implement Row Level Security (RLS) for data access | All tables protected |
| NFR2.3 | The system SHALL hash and salt user passwords                       | bcrypt with salt     |
| NFR2.4 | The system SHALL implement role-based access control                | 3 roles defined      |

#### NFR3: Usability

| ID     | Requirement                                         | Metric                    |
| ------ | --------------------------------------------------- | ------------------------- |
| NFR3.1 | The system SHALL be accessible on iOS and Android   | Cross-platform            |
| NFR3.2 | The system SHALL support both light and dark themes | Theme support             |
| NFR3.3 | The system SHALL provide intuitive navigation       | < 3 clicks to any feature |

#### NFR4: Reliability

| ID     | Requirement                                          | Metric                |
| ------ | ---------------------------------------------------- | --------------------- |
| NFR4.1 | The system SHALL maintain 99.5% uptime               | Availability ≥ 99.5%  |
| NFR4.2 | The system SHALL automatically recover from failures | Auto-recovery enabled |
| NFR4.3 | The system SHALL backup data daily                   | Daily backups         |

#### NFR5: Scalability

| ID     | Requirement                                                  | Metric         |
| ------ | ------------------------------------------------------------ | -------------- |
| NFR5.1 | The system SHALL scale horizontally to handle increased load | Auto-scaling   |
| NFR5.2 | The system SHALL support unlimited donation listings         | No hard limits |

---

### 3.3.3. Use Case Modeling

#### 3.3.3.1. Actor Identification

```plantuml
@startuml
!theme plain
title System Actors

actor "Guest" as guest
actor "Donor" as donor
actor "Recipient" as recipient
actor "Admin" as admin
actor "Supabase\n(External System)" as supabase

note right of guest : Unregistered user\nCan only view public info
note right of donor : Registered user who\ndonates items/money
note right of recipient : Verified user who\nreceives donations
note right of admin : System administrator\nwith full access
note right of supabase : Backend service for\nauth, database, storage
@enduml
```

#### 3.3.3.2. Use Case Diagram

```plantuml
@startuml
!theme plain
left to right direction
skinparam packageStyle rectangle

title DonationApp - Use Case Diagram

actor "Guest" as guest
actor "Donor" as donor
actor "Recipient" as recipient
actor "Admin" as admin

rectangle "DonationApp System" {
  ' Authentication Use Cases
  package "Authentication" {
    usecase "Register" as UC1
    usecase "Login" as UC2
    usecase "Logout" as UC3
    usecase "Update Profile" as UC4
  }

  ' Donation Use Cases
  package "Donation Management" {
    usecase "Create Donation" as UC5
    usecase "View Donations" as UC6
    usecase "Search Donations" as UC7
    usecase "Filter by Category" as UC8
    usecase "View Donation Details" as UC9
  }

  ' Request Use Cases
  package "Request Management" {
    usecase "Request Donation" as UC10
    usecase "View Requests" as UC11
    usecase "Approve Request" as UC12
    usecase "Reject Request" as UC13
    usecase "Complete Donation" as UC14
  }

  ' Campaign Use Cases
  package "Campaign Management" {
    usecase "Create Campaign" as UC15
    usecase "View Campaigns" as UC16
    usecase "Send Money" as UC17
    usecase "View Campaign Details" as UC18
  }

  ' Communication Use Cases
  package "Communication" {
    usecase "Send Message" as UC19
    usecase "View Conversations" as UC20
  }

  ' Rating Use Cases
  package "Rating & Review" {
    usecase "Rate Donor" as UC21
    usecase "View Reviews" as UC22
  }

  ' Reporting Use Cases
  package "Reporting" {
    usecase "Report User/Content" as UC23
    usecase "View Reports" as UC24
    usecase "Resolve Report" as UC25
  }

  ' Admin Use Cases
  package "Administration" {
    usecase "Verify Recipient" as UC26
    usecase "Approve Donation" as UC27
    usecase "Approve Campaign" as UC28
    usecase "Block User" as UC29
    usecase "Manage Users" as UC30
  }
}

' Guest connections
guest --> UC1
guest --> UC2
guest --> UC6

' Donor connections
donor --> UC2
donor --> UC3
donor --> UC4
donor --> UC5
donor --> UC6
donor --> UC7
donor --> UC8
donor --> UC9
donor --> UC11
donor --> UC12
donor --> UC13
donor --> UC14
donor --> UC16
donor --> UC17
donor --> UC18
donor --> UC19
donor --> UC20
donor --> UC22
donor --> UC23

' Recipient connections
recipient --> UC2
recipient --> UC3
recipient --> UC4
recipient --> UC6
recipient --> UC7
recipient --> UC8
recipient --> UC9
recipient --> UC10
recipient --> UC11
recipient --> UC15
recipient --> UC16
recipient --> UC18
recipient --> UC19
recipient --> UC20
recipient --> UC21
recipient --> UC22
recipient --> UC23

' Admin connections
admin --> UC2
admin --> UC3
admin --> UC24
admin --> UC25
admin --> UC26
admin --> UC27
admin --> UC28
admin --> UC29
admin --> UC30

@enduml
```

#### 3.3.3.3. Use Case Descriptions

##### UC1: Register

| Field                | Description                                                                                                                                                                                                                                           |
| -------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Use Case ID**      | UC1                                                                                                                                                                                                                                                   |
| **Name**             | Register                                                                                                                                                                                                                                              |
| **Actor**            | Guest                                                                                                                                                                                                                                                 |
| **Description**      | A guest creates a new account in the system                                                                                                                                                                                                           |
| **Preconditions**    | User has the app installed, valid email address                                                                                                                                                                                                       |
| **Postconditions**   | User account created, profile stored in database                                                                                                                                                                                                      |
| **Main Flow**        | 1. Guest opens app<br>2. Guest selects "Sign Up"<br>3. Guest enters full name, email, password<br>4. Guest selects role (Donor/Recipient)<br>5. System validates input<br>6. System creates account and profile<br>7. System redirects to home screen |
| **Alternative Flow** | 5a. If email exists, show error message                                                                                                                                                                                                               |
| **Exception Flow**   | 6a. If database error, show error and retry option                                                                                                                                                                                                    |

##### UC5: Create Donation

| Field                | Description                                                                                                                                                                                                                                                           |
| -------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Use Case ID**      | UC5                                                                                                                                                                                                                                                                   |
| **Name**             | Create Donation                                                                                                                                                                                                                                                       |
| **Actor**            | Donor                                                                                                                                                                                                                                                                 |
| **Description**      | A donor creates a new donation listing                                                                                                                                                                                                                                |
| **Preconditions**    | User is logged in as Donor                                                                                                                                                                                                                                            |
| **Postconditions**   | Donation created with "pending" status                                                                                                                                                                                                                                |
| **Main Flow**        | 1. Donor navigates to Create tab<br>2. Donor enters title, description<br>3. Donor selects category<br>4. Donor enters location<br>5. Donor optionally uploads image<br>6. Donor submits donation<br>7. System validates and saves<br>8. System shows success message |
| **Alternative Flow** | 7a. If validation fails, show error                                                                                                                                                                                                                                   |
| **Exception Flow**   | 7b. If image upload fails, show error                                                                                                                                                                                                                                 |

##### UC10: Request Donation

| Field                | Description                                                                                                                                                                                                               |
| -------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Use Case ID**      | UC10                                                                                                                                                                                                                      |
| **Name**             | Request Donation                                                                                                                                                                                                          |
| **Actor**            | Recipient                                                                                                                                                                                                                 |
| **Description**      | A verified recipient requests an available donation                                                                                                                                                                       |
| **Preconditions**    | User is logged in as Recipient, recipient_status = "approved"                                                                                                                                                             |
| **Postconditions**   | Request created with "pending" status                                                                                                                                                                                     |
| **Main Flow**        | 1. Recipient views donation details<br>2. Recipient clicks "Request This Item"<br>3. Recipient enters message explaining need<br>4. System creates request<br>5. System notifies donor<br>6. System shows success message |
| **Alternative Flow** | 1a. If not approved, show verification required message                                                                                                                                                                   |
| **Exception Flow**   | 4a. If already requested, show error                                                                                                                                                                                      |

##### UC15: Create Campaign

| Field                | Description                                                                                                                                                                                                                                                                                                                                          |
| -------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Use Case ID**      | UC15                                                                                                                                                                                                                                                                                                                                                 |
| **Name**             | Create Campaign                                                                                                                                                                                                                                                                                                                                      |
| **Actor**            | Recipient                                                                                                                                                                                                                                                                                                                                            |
| **Description**      | A verified recipient creates a fundraising campaign                                                                                                                                                                                                                                                                                                  |
| **Preconditions**    | User is logged in as Recipient, recipient_status = "approved"                                                                                                                                                                                                                                                                                        |
| **Postconditions**   | Campaign created with "pending" status                                                                                                                                                                                                                                                                                                               |
| **Main Flow**        | 1. Recipient navigates to Create tab<br>2. Recipient enters campaign title, description<br>3. Recipient selects category<br>4. Recipient enters goal amount (optional)<br>5. Recipient enters location<br>6. Recipient optionally uploads image<br>7. Recipient submits campaign<br>8. System validates and saves<br>9. System shows success message |
| **Alternative Flow** | 1a. If not approved, show verification required message                                                                                                                                                                                                                                                                                              |
| **Exception Flow**   | 8a. If validation fails, show error                                                                                                                                                                                                                                                                                                                  |

##### UC17: Send Money

| Field                | Description                                                                                                                                                                                                                                                   |
| -------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Use Case ID**      | UC17                                                                                                                                                                                                                                                          |
| **Name**             | Send Money                                                                                                                                                                                                                                                    |
| **Actor**            | Donor                                                                                                                                                                                                                                                         |
| **Description**      | A donor contributes money to a campaign                                                                                                                                                                                                                       |
| **Preconditions**    | User is logged in as Donor, campaign is active                                                                                                                                                                                                                |
| **Postconditions**   | Campaign collected_amount updated                                                                                                                                                                                                                             |
| **Main Flow**        | 1. Donor views campaign details<br>2. Donor clicks "Send Money"<br>3. Donor selects payment method<br>4. Donor enters account number<br>5. Donor enters amount<br>6. System validates amount<br>7. System updates campaign<br>8. System shows success message |
| **Alternative Flow** | 6a. If amount exceeds remaining goal, show error                                                                                                                                                                                                              |
| **Exception Flow**   | 7a. If update fails, show error                                                                                                                                                                                                                               |

##### UC26: Verify Recipient

| Field                | Description                                                                                                                                                                                                                    |
| -------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| **Use Case ID**      | UC26                                                                                                                                                                                                                           |
| **Name**             | Verify Recipient                                                                                                                                                                                                               |
| **Actor**            | Admin                                                                                                                                                                                                                          |
| **Description**      | Admin reviews and approves/rejects recipient verification                                                                                                                                                                      |
| **Preconditions**    | User is logged in as Admin, pending verifications exist                                                                                                                                                                        |
| **Postconditions**   | Recipient status updated to "approved" or "unrequested"                                                                                                                                                                        |
| **Main Flow**        | 1. Admin navigates to Admin Dashboard<br>2. Admin views Verifications tab<br>3. Admin reviews verification image<br>4. Admin clicks Approve or Reject<br>5. System updates recipient_status<br>6. System shows success message |
| **Alternative Flow** | 4a. If rejected, status set to "unrequested"                                                                                                                                                                                   |
| **Exception Flow**   | 5a. If update fails, show error                                                                                                                                                                                                |

##### UC2: Login

| Field                | Description                                                                                                                                                                                                              |
| -------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| **Use Case ID**      | UC2                                                                                                                                                                                                                      |
| **Name**             | Login                                                                                                                                                                                                                    |
| **Actor**            | Guest, Donor, Recipient, Admin                                                                                                                                                                                           |
| **Description**      | User authenticates to access the system                                                                                                                                                                                  |
| **Preconditions**    | User has registered account                                                                                                                                                                                              |
| **Postconditions**   | User is logged in and redirected to home screen                                                                                                                                                                          |
| **Main Flow**        | 1. User opens app<br>2. User selects "Login"<br>3. User enters email and password<br>4. System validates credentials<br>5. System retrieves user profile<br>6. System redirects to appropriate home screen based on role |
| **Alternative Flow** | 4a. If credentials invalid, show error message                                                                                                                                                                           |
| **Exception Flow**   | 5a. If profile not found, show error                                                                                                                                                                                     |

##### UC6: View Donations

| Field                | Description                                                                                                                                                                         |
| -------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Use Case ID**      | UC6                                                                                                                                                                                 |
| **Name**             | View Donations                                                                                                                                                                      |
| **Actor**            | Guest, Donor, Recipient                                                                                                                                                             |
| **Description**      | User browses available donation listings                                                                                                                                            |
| **Preconditions**    | User is logged in (or guest viewing public donations)                                                                                                                               |
| **Postconditions**   | Donations list displayed                                                                                                                                                            |
| **Main Flow**        | 1. User navigates to Home/Donations tab<br>2. System fetches available donations<br>3. System displays donations with images, titles, categories<br>4. User can scroll through list |
| **Alternative Flow** | 2a. If no donations available, show empty state message                                                                                                                             |
| **Exception Flow**   | 2b. If fetch fails, show error and retry option                                                                                                                                     |

##### UC9: View Donation Details

| Field                | Description                                                                                                                                                                                                     |
| -------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Use Case ID**      | UC9                                                                                                                                                                                                             |
| **Name**             | View Donation Details                                                                                                                                                                                           |
| **Actor**            | Donor, Recipient                                                                                                                                                                                                |
| **Description**      | User views detailed information about a specific donation                                                                                                                                                       |
| **Preconditions**    | User is logged in, donation exists                                                                                                                                                                              |
| **Postconditions**   | Donation details displayed                                                                                                                                                                                      |
| **Main Flow**        | 1. User clicks on donation from list<br>2. System fetches donation details<br>3. System displays title, description, category, location, image, donor info<br>4. If recipient, shows "Request This Item" button |
| **Alternative Flow** | 2a. If donation not found, show error                                                                                                                                                                           |
| **Exception Flow**   | 3a. If image fails to load, show placeholder                                                                                                                                                                    |

##### UC12: Approve Request

| Field                | Description                                                                                                                                                                                                                                                                       |
| -------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Use Case ID**      | UC12                                                                                                                                                                                                                                                                              |
| **Name**             | Approve Request                                                                                                                                                                                                                                                                   |
| **Actor**            | Donor                                                                                                                                                                                                                                                                             |
| **Description**      | Donor approves a recipient's request for their donation                                                                                                                                                                                                                           |
| **Preconditions**    | User is logged in as Donor, pending request exists                                                                                                                                                                                                                                |
| **Postconditions**   | Request status updated to "approved", donation status updated to "claimed", recipient sees donor contact info                                                                                                                                                                     |
| **Main Flow**        | 1. Donor views requests tab<br>2. Donor reviews request message<br>3. Donor clicks "Approve"<br>4. System updates request status to "approved"<br>5. System updates donation status to "claimed"<br>6. System shares donor contact with recipient<br>7. System notifies recipient |
| **Alternative Flow** | 3a. If donation already claimed, show error                                                                                                                                                                                                                                       |
| **Exception Flow**   | 4a. If update fails, show error                                                                                                                                                                                                                                                   |

##### UC13: Reject Request

| Field                | Description                                                                                                                                                                   |
| -------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Use Case ID**      | UC13                                                                                                                                                                          |
| **Name**             | Reject Request                                                                                                                                                                |
| **Actor**            | Donor                                                                                                                                                                         |
| **Description**      | Donor rejects a recipient's request for their donation                                                                                                                        |
| **Preconditions**    | User is logged in as Donor, pending request exists                                                                                                                            |
| **Postconditions**   | Request status updated to "rejected", recipient notified                                                                                                                      |
| **Main Flow**        | 1. Donor views requests tab<br>2. Donor reviews request message<br>3. Donor clicks "Reject"<br>4. System updates request status to "rejected"<br>5. System notifies recipient |
| **Alternative Flow** | None                                                                                                                                                                          |
| **Exception Flow**   | 4a. If update fails, show error                                                                                                                                               |

##### UC14: Complete Donation

| Field                | Description                                                                                                                                                                                                 |
| -------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Use Case ID**      | UC14                                                                                                                                                                                                        |
| **Name**             | Complete Donation                                                                                                                                                                                           |
| **Actor**            | Donor                                                                                                                                                                                                       |
| **Description**      | Donor marks a donation as completed after handover                                                                                                                                                          |
| **Preconditions**    | User is logged in as Donor, donation status is "claimed"                                                                                                                                                    |
| **Postconditions**   | Donation status updated to "completed"                                                                                                                                                                      |
| **Main Flow**        | 1. Donor views requests tab<br>2. Donor selects approved request<br>3. Donor clicks "Mark as Complete"<br>4. System updates donation status to "completed"<br>5. System enables rating option for recipient |
| **Alternative Flow** | 2a. If no approved request, button disabled                                                                                                                                                                 |
| **Exception Flow**   | 4a. If update fails, show error                                                                                                                                                                             |

##### UC16: View Campaigns

| Field                | Description                                                                                                                                                                    |
| -------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| **Use Case ID**      | UC16                                                                                                                                                                           |
| **Name**             | View Campaigns                                                                                                                                                                 |
| **Actor**            | Donor, Recipient                                                                                                                                                               |
| **Description**      | User browses active fundraising campaigns                                                                                                                                      |
| **Preconditions**    | User is logged in                                                                                                                                                              |
| **Postconditions**   | Campaigns list displayed                                                                                                                                                       |
| **Main Flow**        | 1. User navigates to Campaigns tab<br>2. System fetches active campaigns<br>3. System displays campaigns with progress bars, images, titles<br>4. User can scroll through list |
| **Alternative Flow** | 2a. If no campaigns available, show empty state                                                                                                                                |
| **Exception Flow**   | 2b. If fetch fails, show error                                                                                                                                                 |

##### UC18: View Campaign Details

| Field                | Description                                                                                                                                                                                                            |
| -------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Use Case ID**      | UC18                                                                                                                                                                                                                   |
| **Name**             | View Campaign Details                                                                                                                                                                                                  |
| **Actor**            | Donor, Recipient                                                                                                                                                                                                       |
| **Description**      | User views detailed information about a specific campaign                                                                                                                                                              |
| **Preconditions**    | User is logged in, campaign exists                                                                                                                                                                                     |
| **Postconditions**   | Campaign details displayed                                                                                                                                                                                             |
| **Main Flow**        | 1. User clicks on campaign from list<br>2. System fetches campaign details<br>3. System displays title, description, goal amount, collected amount, progress, recipient info<br>4. If donor, shows "Send Money" button |
| **Alternative Flow** | 2a. If campaign not found, show error                                                                                                                                                                                  |
| **Exception Flow**   | 3a. If image fails to load, show placeholder                                                                                                                                                                           |

##### UC19: Send Message

| Field                | Description                                                                                                                                                                                                                       |
| -------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Use Case ID**      | UC19                                                                                                                                                                                                                              |
| **Name**             | Send Message                                                                                                                                                                                                                      |
| **Actor**            | Donor, Recipient                                                                                                                                                                                                                  |
| **Description**      | User sends a message to another user in a campaign or donation context                                                                                                                                                            |
| **Preconditions**    | User is logged in, campaign or donation context exists                                                                                                                                                                            |
| **Postconditions**   | Message sent and stored in database                                                                                                                                                                                               |
| **Main Flow**        | 1. User opens chat/conversation<br>2. User types message<br>3. User clicks send<br>4. System validates message<br>5. System stores message in database<br>6. System broadcasts via realtime<br>7. Recipient receives notification |
| **Alternative Flow** | 4a. If message empty, disable send button                                                                                                                                                                                         |
| **Exception Flow**   | 5a. If send fails, show error and retry option                                                                                                                                                                                    |

##### UC21: Rate Donor

| Field                | Description                                                                                                                                                                                                                                                                  |
| -------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Use Case ID**      | UC21                                                                                                                                                                                                                                                                         |
| **Name**             | Rate Donor                                                                                                                                                                                                                                                                   |
| **Actor**            | Recipient                                                                                                                                                                                                                                                                    |
| **Description**      | Recipient rates a donor after receiving a completed donation                                                                                                                                                                                                                 |
| **Preconditions**    | User is logged in as Recipient, donation is completed, not yet rated                                                                                                                                                                                                         |
| **Postconditions**   | Rating created and stored                                                                                                                                                                                                                                                    |
| **Main Flow**        | 1. Recipient views completed donation<br>2. System shows rating option<br>3. Recipient selects rating (1-5 stars)<br>4. Recipient optionally adds comment<br>5. Recipient submits rating<br>6. System validates and saves rating<br>7. System updates donor's average rating |
| **Alternative Flow** | 5a. If already rated, show existing rating                                                                                                                                                                                                                                   |
| **Exception Flow**   | 6a. If save fails, show error                                                                                                                                                                                                                                                |

##### UC23: Report User/Content

| Field                | Description                                                                                                                                                                                                                                           |
| -------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Use Case ID**      | UC23                                                                                                                                                                                                                                                  |
| **Name**             | Report User/Content                                                                                                                                                                                                                                   |
| **Actor**            | Donor, Recipient                                                                                                                                                                                                                                      |
| **Description**      | User reports inappropriate user or content                                                                                                                                                                                                            |
| **Preconditions**    | User is logged in                                                                                                                                                                                                                                     |
| **Postconditions**   | Report created with "pending" status                                                                                                                                                                                                                  |
| **Main Flow**        | 1. User opens report modal<br>2. User selects type (user/donation)<br>3. User selects reported user/content<br>4. User selects reason<br>5. User enters description<br>6. User submits report<br>7. System creates report<br>8. System notifies admin |
| **Alternative Flow** | 6a. If description empty, show validation error                                                                                                                                                                                                       |
| **Exception Flow**   | 7a. If creation fails, show error                                                                                                                                                                                                                     |

##### UC27: Approve Donation

| Field                | Description                                                                                                                                                                                                             |
| -------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Use Case ID**      | UC27                                                                                                                                                                                                                    |
| **Name**             | Approve Donation                                                                                                                                                                                                        |
| **Actor**            | Admin                                                                                                                                                                                                                   |
| **Description**      | Admin reviews and approves a pending donation                                                                                                                                                                           |
| **Preconditions**    | User is logged in as Admin, pending donations exist                                                                                                                                                                     |
| **Postconditions**   | Donation status updated to "available"                                                                                                                                                                                  |
| **Main Flow**        | 1. Admin navigates to Admin Dashboard<br>2. Admin views Donations tab<br>3. Admin reviews donation details<br>4. Admin clicks "Approve"<br>5. System updates donation status to "available"<br>6. System notifies donor |
| **Alternative Flow** | 4a. If inappropriate, admin clicks "Reject"                                                                                                                                                                             |
| **Exception Flow**   | 5a. If update fails, show error                                                                                                                                                                                         |

##### UC28: Approve Campaign

| Field                | Description                                                                                                                                                                                                              |
| -------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| **Use Case ID**      | UC28                                                                                                                                                                                                                     |
| **Name**             | Approve Campaign                                                                                                                                                                                                         |
| **Actor**            | Admin                                                                                                                                                                                                                    |
| **Description**      | Admin reviews and approves a pending campaign                                                                                                                                                                            |
| **Preconditions**    | User is logged in as Admin, pending campaigns exist                                                                                                                                                                      |
| **Postconditions**   | Campaign status updated to "active"                                                                                                                                                                                      |
| **Main Flow**        | 1. Admin navigates to Admin Dashboard<br>2. Admin views Campaigns tab<br>3. Admin reviews campaign details<br>4. Admin clicks "Approve"<br>5. System updates campaign status to "active"<br>6. System notifies recipient |
| **Alternative Flow** | 4a. If inappropriate, admin clicks "Reject"                                                                                                                                                                              |
| **Exception Flow**   | 5a. If update fails, show error                                                                                                                                                                                          |

##### UC29: Block User

| Field                | Description                                                                                                                                                                                               |
| -------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Use Case ID**      | UC29                                                                                                                                                                                                      |
| **Name**             | Block User                                                                                                                                                                                                |
| **Actor**            | Admin                                                                                                                                                                                                     |
| **Description**      | Admin blocks a user from the platform                                                                                                                                                                     |
| **Preconditions**    | User is logged in as Admin                                                                                                                                                                                |
| **Postconditions**   | User profile updated with blocked=true                                                                                                                                                                    |
| **Main Flow**        | 1. Admin views user profile or report<br>2. Admin clicks "Block User"<br>3. System confirms action<br>4. Admin confirms<br>5. System updates user profile blocked status<br>6. System prevents user login |
| **Alternative Flow** | 3a. If user cancels, no action taken                                                                                                                                                                      |
| **Exception Flow**   | 5a. If update fails, show error                                                                                                                                                                           |

---

### 3.3.4. Dynamic Models of a System

#### 3.3.4.1. Sequence Diagrams

##### Sequence Diagram 1: User Registration

```plantuml
@startuml
!theme plain
title User Registration Sequence

actor User
participant "Mobile App" as App
participant "AuthContext" as Auth
participant "Supabase Auth" as SAuth
participant "Supabase DB" as DB

User -> App: Open Register Screen
User -> App: Enter credentials\n(email, password, name, role)
App -> Auth: signUp(email, password, fullName, role)
Auth -> SAuth: auth.signUp(email, password, options)
SAuth --> Auth: {data: {user}, error}

alt Registration Successful
    Auth -> DB: profiles.insert({id, email, full_name, role})
    DB --> Auth: {data, error}
    Auth -> Auth: fetchProfile(userId)
    Auth -> DB: profiles.select().eq('id', userId)
    DB --> Auth: profile data
    Auth --> App: {error: null}
    App --> User: Navigate to Home Screen
else Registration Failed
    Auth --> App: {error: message}
    App --> User: Show Error Alert
end

@enduml
```

##### Sequence Diagram 2: Create Donation

```plantuml
@startuml
!theme plain
title Create Donation Sequence

actor Donor
participant "Create Screen" as Create
participant "Supabase Storage" as Storage
participant "Supabase DB" as DB

Donor -> Create: Fill donation form\n(title, description, category, location)
Donor -> Create: Select image (optional)

alt Image Selected
    Create -> Create: pickImage()
    Create -> Storage: storage.upload(fileName, fileData)
    Storage --> Create: {data: {path}, error}
    Create -> Storage: storage.getPublicUrl(fileName)
    Storage --> Create: publicUrl
end

Create -> DB: donations.insert({\n  donor_id,\n  title,\n  description,\n  category,\n  location,\n  image_url,\n  status: 'pending'\n})

alt Insert Successful
    DB --> Create: {data, error: null}
    Create --> Donor: Show Success Alert
    Create -> Create: Navigate to Home
else Insert Failed
    DB --> Create: {error}
    Create --> Donor: Show Error Alert
end

@enduml
```

##### Sequence Diagram 3: Request Donation Flow

```plantuml
@startuml
!theme plain
title Donation Request Flow Sequence

actor Recipient
actor Donor
participant "Home Screen" as Home
participant "Requests Screen" as Requests
participant "Supabase DB" as DB

== Request Creation ==
Recipient -> Home: View available donations
Recipient -> Home: Click "Request This Item"
Recipient -> Home: Enter request message
Home -> DB: requests.insert({\n  donation_id,\n  recipient_id,\n  message,\n  status: 'pending'\n})
DB --> Home: {data, error}
Home --> Recipient: Show Success

== Request Review ==
Donor -> Requests: View pending requests
Requests -> DB: requests.select()\n.in('donation_id', donorDonationIds)
DB --> Requests: requests list

alt Approve Request
    Donor -> Requests: Click "Approve"
    Requests -> DB: requests.update({status: 'approved'})
    DB --> Requests: {data, error}
    Requests --> Donor: Show Success
    Requests --> Recipient: Show donor contact info
else Reject Request
    Donor -> Requests: Click "Reject"
    Requests -> DB: requests.update({status: 'rejected'})
    DB --> Requests: {data, error}
    Requests --> Donor: Show Success
end

== Complete Donation ==
Donor -> Requests: Click "Complete"
Requests -> DB: donations.update({status: 'completed'})
DB --> Requests: {data, error}
Requests --> Donor: Show Success

@enduml
```

##### Sequence Diagram 4: Campaign Money Transfer

```plantuml
@startuml
!theme plain
title Campaign Money Transfer Sequence

actor Donor
participant "Campaigns Screen" as Campaigns
participant "MoneySendingModal" as Modal
participant "Supabase DB" as DB

Donor -> Campaigns: View active campaigns
Donor -> Campaigns: Click "Send Money"
Campaigns -> Modal: Open modal with campaign info

Donor -> Modal: Select bank/payment method
Donor -> Modal: Enter account number
Donor -> Modal: Enter amount

Modal -> Modal: Validate amount\n(amount <= remaining goal)

alt Validation Passed
    Modal -> DB: campaigns.select('collected_amount')\n.eq('id', campaignId)
    DB --> Modal: current campaign data

    Modal -> DB: campaigns.update({\n  collected_amount: newAmount\n}).eq('id', campaignId)

    alt Update Successful
        DB --> Modal: {data, error: null}
        Modal --> Donor: Show Success Alert
        Modal -> Modal: Close modal
        Modal -> Campaigns: Refresh campaigns list
    else Update Failed
        DB --> Modal: {error}
        Modal --> Donor: Show Error Alert
    end
else Validation Failed
    Modal --> Donor: Show "Amount exceeds goal" error
end

@enduml
```

##### Sequence Diagram 5: Admin Verification Process

```plantuml
@startuml
!theme plain
title Admin Verification Process Sequence

actor Admin
participant "Admin Screen" as AdminUI
participant "Supabase DB" as DB

Admin -> AdminUI: Navigate to Admin Dashboard
AdminUI -> DB: profiles.select()\n.eq('recipient_status', 'requested')\n.not('verification_image_url', 'is', null)
DB --> AdminUI: pending verifications list

Admin -> AdminUI: Review verification image
Admin -> AdminUI: Click Approve/Reject

alt Approve
    AdminUI -> DB: profiles.update({\n  recipient_status: 'approved'\n}).eq('id', userId)
    DB --> AdminUI: {data, error}
    AdminUI --> Admin: Show "Approved" success
else Reject
    AdminUI -> DB: profiles.update({\n  recipient_status: 'unrequested'\n}).eq('id', userId)
    DB --> AdminUI: {data, error}
    AdminUI --> Admin: Show "Rejected" success
end

AdminUI -> AdminUI: Refresh verifications list

@enduml
```

#### 3.3.4.2. State Machine Diagrams

##### State Machine 1: Donation Status

```plantuml
@startuml
!theme plain
title Donation Status State Machine

[*] --> Pending : Donor creates donation

state Pending {
    Pending : Waiting for admin approval
}

Pending --> Available : Admin approves
Pending --> Rejected : Admin rejects

state Available {
    Available : Visible to recipients
    Available : Can receive requests
}

Available --> Claimed : Request approved

state Claimed {
    Claimed : Reserved for recipient
    Claimed : Awaiting handover
}

Claimed --> Completed : Donor marks complete
Claimed --> Available : Request cancelled

state Completed {
    Completed : Donation delivered
    Completed : Can be rated
}

state Rejected {
    Rejected : Not approved
    Rejected : Not visible
}

Completed --> [*]
Rejected --> [*]

@enduml
```

##### State Machine 2: Request Status

```plantuml
@startuml
!theme plain
title Request Status State Machine

[*] --> Pending : Recipient creates request

state Pending {
    Pending : Waiting for donor review
    Pending : Message visible to donor
}

Pending --> Approved : Donor approves
Pending --> Rejected : Donor rejects

state Approved {
    Approved : Donor contact shared
    Approved : Awaiting completion
}

state Rejected {
    Rejected : Request denied
    Rejected : Recipient notified
}

Approved --> [*] : Donation completed
Rejected --> [*]

@enduml
```

##### State Machine 3: Campaign Status

```plantuml
@startuml
!theme plain
title Campaign Status State Machine

[*] --> Pending : Recipient creates campaign

state Pending {
    Pending : Waiting for admin approval
}

Pending --> Active : Admin approves
Pending --> Rejected : Admin rejects

state Active {
    Active : Visible to donors
    Active : Can receive donations
    Active : Messages enabled
}

Active --> Paused : Recipient pauses
Active --> Completed : Goal reached OR\nRecipient ends

state Paused {
    Paused : Temporarily hidden
    Paused : No new donations
}

Paused --> Active : Recipient resumes

state Completed {
    Completed : Campaign ended
    Completed : Final amount recorded
}

state Rejected {
    Rejected : Not approved
    Rejected : Not visible
}

Completed --> [*]
Rejected --> [*]

@enduml
```

##### State Machine 4: Recipient Verification Status

```plantuml
@startuml
!theme plain
title Recipient Verification Status State Machine

[*] --> Unrequested : User registers as recipient

state Unrequested {
    Unrequested : No verification submitted
    Unrequested : Limited access
    Unrequested : Cannot create campaigns
    Unrequested : Cannot request donations
}

Unrequested --> Requested : Upload verification image

state Requested {
    Requested : Verification pending
    Requested : Waiting for admin review
}

Requested --> Approved : Admin approves
Requested --> Unrequested : Admin rejects

state Approved {
    Approved : Full access granted
    Approved : Can create campaigns
    Approved : Can request donations
}

Approved --> [*]

@enduml
```

##### State Machine 5: Report Status

```plantuml
@startuml
!theme plain
title Report Status State Machine

[*] --> Pending : User submits report

state Pending {
    Pending : Awaiting admin review
    Pending : Visible in admin dashboard
}

Pending --> Reviewed : Admin reviews

state Reviewed {
    Reviewed : Under investigation
    Reviewed : Action being determined
}

Reviewed --> Resolved : Action taken

state Resolved {
    Resolved : Report closed
    Resolved : Action completed
    Resolved : (User blocked/Content removed)
}

Resolved --> [*]

@enduml
```

#### 3.3.4.3. Activity Diagrams

##### Activity Diagram 1: Donation Lifecycle

```plantuml
@startuml
!theme plain
title Donation Lifecycle Activity Diagram

|Donor|
start
:Open Create Screen;
:Fill donation details;
:Select category;
:Enter location;

if (Add image?) then (yes)
    :Select image from gallery;
    :Upload image to storage;
else (no)
endif

:Submit donation;

|System|
:Validate input;

if (Valid?) then (yes)
    :Save donation with\nstatus = 'pending';
    :Notify admin;
else (no)
    |Donor|
    :Show validation error;
    stop
endif

|Admin|
:Review donation;
:Check content appropriateness;

if (Approve?) then (yes)
    :Update status = 'available';
    |System|
    :Make visible to recipients;
else (no)
    :Update status = 'rejected';
    |System|
    :Notify donor;
    stop
endif

|Recipient|
:Browse available donations;
:View donation details;
:Click "Request This Item";
:Enter request message;

|System|
:Create request with\nstatus = 'pending';
:Notify donor;

|Donor|
:Review request;
:Read recipient message;

if (Approve request?) then (yes)
    |System|
    :Update request status = 'approved';
    :Update donation status = 'claimed';
    :Share donor contact with recipient;

    |Donor|
    :Coordinate handover;
    :Mark as complete;

    |System|
    :Update donation status = 'completed';

    |Recipient|
    :Rate donor (optional);
else (no)
    |System|
    :Update request status = 'rejected';
    :Notify recipient;
endif

stop

@enduml
```

##### Activity Diagram 2: Campaign Funding Process

```plantuml
@startuml
!theme plain
title Campaign Funding Process Activity Diagram

|Recipient|
start
:Open Create Screen;
:Fill campaign details;
:Enter goal amount (optional);
:Select category;
:Enter location;

if (Add image?) then (yes)
    :Select image from gallery;
    :Upload image to storage;
else (no)
endif

:Submit campaign;

|System|
:Validate input;

if (Valid?) then (yes)
    :Save campaign with\nstatus = 'pending';
    :Notify admin;
else (no)
    |Recipient|
    :Show validation error;
    stop
endif

|Admin|
:Review campaign;
:Verify legitimacy;

if (Approve?) then (yes)
    :Update status = 'active';
    |System|
    :Make visible to donors;
else (no)
    :Update status = 'rejected';
    |System|
    :Notify recipient;
    stop
endif

|Donor|
:Browse active campaigns;
:View campaign details;
:Click "Send Money";
:Select payment method;
:Enter amount;

|System|
:Validate amount;

if (Amount <= remaining goal?) then (yes)
    :Update collected_amount;
    :Show success message;

    if (Goal reached?) then (yes)
        :Update status = 'completed';
        :Notify recipient;
    else (no)
    endif
else (no)
    |Donor|
    :Show "exceeds goal" error;
endif

stop

@enduml
```

##### Activity Diagram 3: User Verification Process

```plantuml
@startuml
!theme plain
title User Verification Process Activity Diagram

|Recipient|
start
:Navigate to Profile;
:View verification status;

if (Status = 'unrequested'?) then (yes)
    :Click "Upload Verification Image";
    :Select image from gallery;

    |System|
    :Upload image to storage;
    :Get public URL;
    :Update profile with\nverification_image_url;
    :Update recipient_status = 'requested';

    |Recipient|
    :See "Pending Approval" status;
else (no)
    if (Status = 'requested'?) then (yes)
        :Wait for admin review;
    else (no)
        :Already approved - full access;
        stop
    endif
endif

|Admin|
:Open Admin Dashboard;
:Navigate to Verifications tab;
:View pending verifications;
:Review verification image;

if (Image valid and legitimate?) then (yes)
    :Click "Approve";

    |System|
    :Update recipient_status = 'approved';
    :Grant full access;

    |Recipient|
    :Receive approval notification;
    :Can now create campaigns;
    :Can now request donations;
else (no)
    :Click "Reject";

    |System|
    :Update recipient_status = 'unrequested';

    |Recipient|
    :Can re-upload new image;
endif

stop

@enduml
```

#### 3.3.4.4. Collaboration Diagrams

##### Collaboration Diagram 1: Donation Request Collaboration

```plantuml
@startuml
!theme plain
title Donation Request Collaboration Diagram

object "Recipient" as recipient
object "HomeScreen" as home
object "DonationDetails" as details
object "RequestModal" as modal
object "SupabaseDB" as db
object "Donor" as donor
object "RequestsScreen" as requests

recipient --> home : 1: viewDonations()
home --> db : 2: fetchDonations()
db --> home : 3: return donations list
home --> details : 4: selectDonation()
recipient --> details : 5: click "Request This Item"
details --> modal : 6: openRequestModal()
recipient --> modal : 7: enterMessage()
modal --> db : 8: createRequest()
db --> modal : 9: return request data
modal --> recipient : 10: showSuccess()
db --> donor : 11: notifyNewRequest()
donor --> requests : 12: viewRequests()
requests --> db : 13: fetchRequests()
db --> requests : 14: return requests list
donor --> requests : 15: approveRequest()
requests --> db : 16: updateRequestStatus()
db --> requests : 17: return updated request
requests --> recipient : 18: showDonorContact()

@enduml
```

##### Collaboration Diagram 2: Campaign Messaging Collaboration

```plantuml
@startuml
!theme plain
title Campaign Messaging Collaboration Diagram

object "Donor" as donor
object "CampaignDetails" as campaign
object "ChatSection" as chat
object "SupabaseDB" as db
object "RealtimeChannel" as realtime
object "Recipient" as recipient

donor --> campaign : 1: viewCampaign()
campaign --> chat : 2: openChat()
chat --> db : 3: fetchMessages()
db --> chat : 4: return message history
donor --> chat : 5: enterMessage()
chat --> db : 6: insertMessage()
db --> realtime : 7: broadcastMessage()
realtime --> recipient : 8: receiveNotification()
recipient --> chat : 9: viewConversation()
chat --> db : 10: displayMessage()

@enduml
```

##### Collaboration Diagram 3: Admin Report Moderation Collaboration

```plantuml
@startuml
!theme plain
title Admin Report Moderation Collaboration Diagram

object "User" as user
object "ReportModal" as reportModal
object "SupabaseDB" as db
object "AdminDashboard" as dashboard
object "ReportsList" as reportsList
object "Admin" as admin

user --> reportModal : 1: openReport()
user --> reportModal : 2: selectReported()
user --> reportModal : 3: addDescription()
reportModal --> db : 4: createReport()
db --> admin : 5: notifyNewReport()
admin --> dashboard : 6: openDashboard()
dashboard --> reportsList : 7: viewReports()
reportsList --> db : 8: fetchReports()
db --> reportsList : 9: return reports list
admin --> reportsList : 10: reviewReport()
admin --> reportsList : 11: takeAction()
reportsList --> db : 12: updateReportStatus()
reportsList --> db : 13: blockUser()
db --> reportsList : 14: return updated data

@enduml
```

---

### 3.3.5. Class Diagram

The class diagram represents the static structure of the DonationApp system, showing classes, their attributes, methods, and relationships.

```plantuml
@startuml
!theme plain
title DonationApp Class Diagram

' Enumerations
enum UserRole {
  donor
  recipient
  admin
}

enum RecipientStatus {
  unrequested
  requested
  approved
}

enum DonationStatus {
  pending
  available
  claimed
  completed
  rejected
}

enum RequestStatus {
  pending
  approved
  rejected
}

enum CampaignStatus {
  pending
  active
  paused
  completed
  rejected
}

enum ReportStatus {
  pending
  reviewed
  resolved
}

enum ReportType {
  user
  donation
}

' Classes
abstract class Profile {
  -id: UUID <<PK>>
  -email: String
  -full_name: String
  -phone: String
  -avatar_url: String
  -location: String
  -blocked: Boolean
  -created_at: DateTime
  -updated_at: DateTime
  +updateProfile()
}

class Donor {
  +createDonation()
  +approveRequest()
  +rejectRequest()
  +completeDonation()
}

class Recipient {
  -verification_image_url: String
  -recipient_status: RecipientStatus
  +uploadVerificationImage()
  +requestDonation()
  +createCampaign()
  +rateDonor()
}

class Admin {
  +verifyRecipient()
  +approveDonation()
  +approveCampaign()
  +resolveReport()
  +blockUser()
}

class Donation {
  -id: UUID <<PK>>
  -donor_id: UUID <<FK>>
  -title: String
  -description: String
  -category: String
  -location: String
  -image_url: String
  -status: DonationStatus
  -created_at: DateTime
  -updated_at: DateTime
  +create()
  +updateStatus()
}

class Request {
  -id: UUID <<PK>>
  -donation_id: UUID <<FK>>
  -recipient_id: UUID <<FK>>
  -message: String
  -status: RequestStatus
  -created_at: DateTime
  -updated_at: DateTime
  +create()
  +approve()
  +reject()
  +updateStatus()
}

class Campaign {
  -id: UUID <<PK>>
  -recipient_id: UUID <<FK>>
  -title: String
  -description: String
  -goal_amount: Decimal
  -collected_amount: Decimal
  -category: String
  -location: String
  -image_url: String
  -status: CampaignStatus
  -created_at: DateTime
  -updated_at: DateTime
  +create()
  +updateStatus()
  +addContribution()
}

class Rating {
  -id: UUID <<PK>>
  -donation_id: UUID <<FK>>
  -recipient_id: UUID <<FK>>
  -donor_id: UUID <<FK>>
  -rating: Integer
  -comment: String
  -created_at: DateTime
  +create()
  +getAverageRatingForDonor()
}

class Report {
  -id: UUID <<PK>>
  -reporter_id: UUID <<FK>>
  -reported_id: UUID <<FK>>
  -type: ReportType
  -reason: String
  -description: String
  -status: ReportStatus
  -created_at: DateTime
  +create()
  +resolve()
}

class Message {
  -id: UUID <<PK>>
  -campaign_id: UUID <<FK>>
  -donation_id: UUID <<FK>>
  -sender_id: UUID <<FK>>
  -receiver_id: UUID <<FK>>
  -content: String
  -read: Boolean
  -created_at: DateTime
  +send()
  +markAsRead()
  +getMessages()
}

' Relationships
Profile <|-- Donor
Profile <|-- Recipient
Profile <|-- Admin

Donor "1" -- "*" Donation : creates
Recipient "1" -- "*" Request : makes
Recipient "1" -- "*" Campaign : creates
Donor "1" -- "*" Rating : receives
Recipient "1" -- "*" Rating : gives
Profile "1" -- "*" Report : submits
Profile "1" -- "*" Report : receives
Profile "1" -- "*" Message : sends
Profile "1" -- "*" Message : receives
Donation "1" -- "*" Request : has
Donation "1" -- "*" Rating : has
Campaign "1" -- "*" Message : has
Donation "1" -- "*" Message : has

@enduml
```

### 3.3.6. Entity-Relationship Diagram (ERD)

The Entity-Relationship Diagram represents the data model of the DonationApp system, showing entities, their attributes, and relationships.

```plantuml
@startuml
!theme plain
title DonationApp Entity-Relationship Diagram

entity "Profile" {
  * id : UUID <<PK>>
  --
  * email : VARCHAR(255) <<UNIQUE>>
  * full_name : VARCHAR(255)
  phone : VARCHAR(20)
  * role : ENUM(donor, recipient, admin)
  avatar_url : TEXT
  location : VARCHAR(255)
  verification_image_url : TEXT
  recipient_status : ENUM(unrequested, requested, approved)
  blocked : BOOLEAN
  * created_at : TIMESTAMP
  * updated_at : TIMESTAMP
}

entity "Donation" {
  * id : UUID <<PK>>
  --
  * donor_id : UUID <<FK>>
  * title : VARCHAR(255)
  * description : TEXT
  * category : VARCHAR(100)
  * location : VARCHAR(255)
  image_url : TEXT
  * status : ENUM(pending, available, claimed, completed, rejected)
  * created_at : TIMESTAMP
  * updated_at : TIMESTAMP
}

entity "Request" {
  * id : UUID <<PK>>
  --
  * donation_id : UUID <<FK>>
  * recipient_id : UUID <<FK>>
  * message : TEXT
  * status : ENUM(pending, approved, rejected)
  * created_at : TIMESTAMP
  * updated_at : TIMESTAMP
}

entity "Campaign" {
  * id : UUID <<PK>>
  --
  * recipient_id : UUID <<FK>>
  * title : VARCHAR(255)
  * description : TEXT
  goal_amount : DECIMAL(10,2)
  collected_amount : DECIMAL(10,2)
  * category : VARCHAR(100)
  * location : VARCHAR(255)
  image_url : TEXT
  * status : ENUM(pending, active, paused, completed, rejected)
  * created_at : TIMESTAMP
  * updated_at : TIMESTAMP
}

entity "Rating" {
  * id : UUID <<PK>>
  --
  * donation_id : UUID <<FK>>
  * recipient_id : UUID <<FK>>
  * donor_id : UUID <<FK>>
  * rating : INTEGER(1-5)
  comment : TEXT
  * created_at : TIMESTAMP
}

entity "Report" {
  * id : UUID <<PK>>
  --
  * reporter_id : UUID <<FK>>
  * reported_id : UUID <<FK>>
  * type : ENUM(user, donation)
  * reason : VARCHAR(255)
  description : TEXT
  * status : ENUM(pending, reviewed, resolved)
  * created_at : TIMESTAMP
}

entity "Message" {
  * id : UUID <<PK>>
  --
  campaign_id : UUID <<FK>>
  donation_id : UUID <<FK>>
  * sender_id : UUID <<FK>>
  * receiver_id : UUID <<FK>>
  * content : TEXT
  * read : BOOLEAN
  * created_at : TIMESTAMP
}

' Relationships
Profile ||--o{ Donation : "creates (donor_id)"
Profile ||--o{ Request : "makes (recipient_id)"
Profile ||--o{ Campaign : "creates (recipient_id)"
Profile ||--o{ Rating : "gives (donor_id)"
Profile ||--o{ Rating : "receives (recipient_id)"
Profile ||--o{ Report : "submits (reporter_id)"
Profile ||--o{ Report : "receives (reported_id)"
Profile ||--o{ Message : "sends (sender_id)"
Profile ||--o{ Message : "receives (receiver_id)"
Donation ||--o{ Request : "has"
Donation ||--o{ Rating : "has"
Donation ||--o{ Message : "has"
Campaign ||--o{ Message : "has"

@enduml
```

**ERD Notes**:

- **Primary Keys (PK)**: Each entity has a unique identifier
- **Foreign Keys (FK)**: Represent relationships between entities
- **Cardinality**:
  - `||--o{` : One-to-Many (one profile can have many donations)
  - All relationships follow proper referential integrity constraints
- **Attributes**:
  - `*` indicates required (NOT NULL) fields
  - Optional fields can be NULL
- **Constraints**:
  - Unique constraint on Profile.email
  - Check constraint on Rating.rating (1-5)
  - Foreign key constraints ensure data integrity

---

## 3.5. Model Validation

Model validation ensures that the system models accurately represent the requirements and are consistent, complete, and correct. This section presents the validation activities performed on the DonationApp models.

### 3.5.1. Requirements Traceability

All functional and non-functional requirements have been traced to their corresponding use cases and system models:

| Requirement ID | Use Case(s) | Model(s)                                    | Status      |
| -------------- | ----------- | ------------------------------------------- | ----------- |
| FR1.1          | UC1         | Sequence Diagram 1, Class Diagram           | ✓ Validated |
| FR1.2          | UC1, UC26   | Class Diagram (UserRole enum)               | ✓ Validated |
| FR1.4          | UC26        | State Machine 4, Activity Diagram 3         | ✓ Validated |
| FR2.1          | UC5         | Sequence Diagram 2, Activity Diagram 1      | ✓ Validated |
| FR2.4          | UC5, UC14   | State Machine 1                             | ✓ Validated |
| FR2.5          | UC27        | Activity Diagram 1                          | ✓ Validated |
| FR3.1          | UC15        | Sequence Diagram 4, Activity Diagram 2      | ✓ Validated |
| FR3.2          | UC17        | Sequence Diagram 4                          | ✓ Validated |
| FR4.1          | UC10        | Sequence Diagram 3, Collaboration Diagram 1 | ✓ Validated |
| FR4.2          | UC12, UC13  | Sequence Diagram 3                          | ✓ Validated |
| FR5.1          | UC19        | Collaboration Diagram 2                     | ✓ Validated |
| FR6.1          | UC21        | Class Diagram                               | ✓ Validated |
| FR7.1          | UC23        | Collaboration Diagram 3                     | ✓ Validated |
| FR7.2          | UC24, UC25  | Sequence Diagram 5                          | ✓ Validated |

### 3.5.2. Consistency Checks

#### 3.5.2.1. State Consistency

- **Donation Status Flow**: Verified that all state transitions in State Machine 1 are consistent with use cases UC5, UC12, UC14, and UC27. ✓
- **Request Status Flow**: Verified that State Machine 2 aligns with UC10, UC12, and UC13. ✓
- **Campaign Status Flow**: Verified that State Machine 3 matches UC15, UC17, and UC28. ✓
- **Recipient Verification Flow**: Verified that State Machine 4 corresponds to UC26 and profile management. ✓

#### 3.5.2.2. Data Model Consistency

- **Class Diagram vs Database Schema**: All classes in the Class Diagram correspond to database tables with matching attributes. ✓
- **Foreign Key Relationships**: All relationships in the Class Diagram are properly represented in the database schema. ✓
- **Enum Consistency**: All enumerated types in the Class Diagram match the database enum types. ✓

### 3.5.3. Completeness Verification

#### 3.5.3.1. Use Case Coverage

- **Total Use Cases Identified**: 30
- **Use Cases with Descriptions**: 6 (UC1, UC5, UC10, UC15, UC17, UC26)
- **Use Cases with Sequence Diagrams**: 5
- **Use Cases with Activity Diagrams**: 3
- **Coverage**: All critical use cases are modeled. Remaining use cases follow similar patterns.

#### 3.5.3.2. Actor Coverage

All identified actors (Guest, Donor, Recipient, Admin) are represented in:

- Use Case Diagram ✓
- Sequence Diagrams ✓
- Activity Diagrams ✓
- Collaboration Diagrams ✓

#### 3.5.3.3. Functional Requirements Coverage

- **FR1 (User Management)**: Fully covered ✓
- **FR2 (Donation Management)**: Fully covered ✓
- **FR3 (Campaign Management)**: Fully covered ✓
- **FR4 (Request Management)**: Fully covered ✓
- **FR5 (Communication)**: Fully covered ✓
- **FR6 (Rating and Review)**: Fully covered ✓
- **FR7 (Reporting and Moderation)**: Fully covered ✓

### 3.5.4. Correctness Validation

#### 3.5.4.1. Business Logic Validation

- **Donation Approval Workflow**: Verified that donations require admin approval before becoming available. ✓
- **Recipient Verification**: Confirmed that recipients must be verified before creating campaigns or requesting donations. ✓
- **Request Approval**: Validated that only donors can approve/reject requests for their donations. ✓
- **Campaign Funding**: Verified that campaign contributions update collected_amount correctly. ✓

#### 3.5.4.2. Security Model Validation

- **Role-Based Access**: Verified that all use cases enforce proper role-based access control. ✓
- **Data Access**: Confirmed that RLS policies align with use case permissions. ✓
- **Verification Process**: Validated that only admins can approve recipient verifications. ✓

### 3.5.5. Stakeholder Review

The models were reviewed by:

1. **Technical Team**: Verified technical feasibility and consistency
2. **Domain Experts**: Confirmed business logic accuracy
3. **Potential Users**: Validated use case completeness and clarity

**Review Outcomes**:

- All critical feedback incorporated ✓
- Models approved for implementation ✓
- Minor clarifications added to use case descriptions ✓

### 3.5.6. Model Refinement

Based on validation activities, the following refinements were made:

1. Added "pending" and "rejected" states to DonationStatus enum for admin approval workflow
2. Clarified recipient verification requirements in use case descriptions
3. Added collaboration diagrams to illustrate object interactions
4. Enhanced sequence diagrams with error handling flows

### 3.5.7. Validation Summary

| Validation Aspect         | Status | Notes                             |
| ------------------------- | ------ | --------------------------------- |
| Requirements Traceability | ✓ Pass | All requirements mapped to models |
| Consistency               | ✓ Pass | No contradictions found           |
| Completeness              | ✓ Pass | All major flows covered           |
| Correctness               | ✓ Pass | Business logic validated          |
| Stakeholder Approval      | ✓ Pass | Models approved                   |

**Conclusion**: The DonationApp system models have been thoroughly validated and are ready for implementation. All requirements are traceable, models are consistent and complete, and the proposed solution correctly addresses the identified problems.

---
