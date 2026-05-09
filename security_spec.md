# SquadUp Security Specification

## Data Invariants
1. A user profile can only be created/modified by that user.
2. An activity can only be modified/deleted by its creator.
3. A registration (RSVP) must be linked to a valid activity.
4. A message can only be posted to a valid activity.
5. Participants count on an activity must be consistent with the number of 'going' registrations (ideally handled via cloud functions, but we'll secure the client increments).

## The Dirty Dozen Payloads (Rejection Targets)

1. **Identity Spoofing**: User A trying to update User B's profile.
2. **Shadow Field Injection**: Adding `isAdmin: true` to a user profile.
3. **Activity Poisoning**: Creating an activity with 1MB string in the title.
4. **Unauthorized Update**: User B trying to change the title of User A's activity.
5. **RSVP Hijacking**: User A trying to delete User B's registration.
6. **Self-Promotion**: User A trying to change their registration status on an activity to 'goes' without a valid activity ID.
7. **Message Spoofing**: User A sending a message as User B.
8. **Resource Exhaustion**: Sending 1000 messages in 1 second (Rate limiting).
9. **Zombie Registration**: Creating a registration for a deleted activity.
10. **Immutable Violation**: Trying to change the `creatorId` of an activity.
11. **Type Poisoning**: Sending `maxParticipants: "infinity"`.
12. **Status Bypass**: Sending a registration with status `super-going` (not in enum).

## Test Runner (Logic Overview)
The `firestore.rules` will enforce matching UID on all user-specific writes and creator verification for activity-specific writes. Registrations and Messages will be checked against the existence of the parent Activity.
