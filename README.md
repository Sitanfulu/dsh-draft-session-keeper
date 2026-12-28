# Draft session keeper

Keeps new sessions that have unsent drafts reachable after you switch sessions, and lets you keep several draft sessions at once.

## What it does

In DSH, a blank new session that is not the current selection is hidden from the built-in workspace list, even when it holds an unsent draft. Also, the built-in **New session** button normally reuses an existing blank session, so a workspace can only hold one unsent new-session draft through that button. This plugin adds a compact strip below the sidebar's **New session** button:

- **New draft session** (`新建草稿会话`) always opens an additional fresh blank session in the current workspace (or the most recently active workspace). The current unsent draft stays listed, so several draft sessions can exist at the same time. If the current session is already an empty blank, the button is disabled and its tooltip explains that you can type into the composer instead of creating a duplicate.
- **Built-in New session behavior**: the top New session button, a workspace's `+` button, and `Ctrl+N` normally reuse the first reusable blank session in the target workspace. The plugin wraps the workspace service's `startSession` so that when that candidate blank still holds an unsent draft, a fresh blank session is created in the same target workspace instead and opened, leaving the draft session untouched. If the candidate is an empty blank (no draft), the built-in reuse behavior runs unchanged. Calls that request initial content (`prompt`, `whenDraftExists: 'replace'`, or `clearPreviousDraft: true`) are passed through to the built-in flow untouched. The wrapper is removed when the plugin unloads.
- **Unsent drafts** (`草稿会话 (N)`) lists every blank session with a non-empty draft in catalog order, with a one-line preview of the draft text (or the attachment count when only attachments are staged). When drafts span more than one workspace, each row also shows the workspace name. The list scrolls after a few rows instead of pushing the workspace list down.
- Error messages under the action auto-dismiss after a few seconds; any new action also clears them.
- Selecting an entry opens that session and restores its draft through the built-in composer persistence.
- Each entry has a delete control: the trash icon turns into **Confirm delete** (`确认删除`); confirming clears that draft's text and staged attachments through the composer input facade and rewrites DSH's saved conversation draft to empty. The blank session itself stays as a reusable empty blank; the draft content is removed.
- An entry is hidden while that session is the current one, and disappears from the list once the session has been sent (no longer blank), its draft is empty, or the session is archived.
- Collapsing the sidebar hides the entries and the action; expanding it shows them again.

## Implementation notes

- Client-only plugin: the Host half is an empty `apply()`.
- It registers an HOC layer in the `sidebar.session.action` slot and does not replace the built-in workspace list.
- Draft state is observed through DSH's own `conversation.input` and read-only `sessions.retain({ connection: false })` references. Drafts remain in the browser's `localStorage` under DSH's normal conversation store keys (`dsh.conversation.<sessionId>`); deleting a draft also empties the `draft` field of that stored record so it cannot reappear after a reload. Nothing is sent, and the session log is not modified.
- **New draft session** calls `sessions.create({ workspaceId })` without a reusable session id, so the Host mints a fresh blank session instead of reusing the first one, then opens it with `uiWorkspace.openSession()`. It passes the current blank session's agent preset when one is recorded; otherwise the Host default applies.
- The plugin stays inactive if the conversation, session, workspace, or sidebar UI services are unavailable.
- Turning the plugin off restores the built-in behavior; existing drafts stay in `localStorage`.

## Compatibility

Originally written for DSH `^0.2.3-alpha.2` (the observed blank-session visibility, session creation, and composer input APIs of that release). The declared range is `^0.4.0-rc.1` in `package.json` (`engines.dsh`).
