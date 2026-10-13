// ignore: unused_import
import 'package:intl/intl.dart' as intl;

import 'app_localizations.dart';

// ignore_for_file: type=lint

/// The translations for English (`en`).
class AppL10nEn extends AppL10n {
  AppL10nEn([String locale = 'en']) : super(locale);

  @override
  String get appTitle => 'Kit App';

  @override
  String get emailLabel => 'Email';

  @override
  String get passwordLabel => 'Password';

  @override
  String get nameLabel => 'Name';

  @override
  String get emailRequired => 'Enter your email';

  @override
  String get emailInvalid => 'Enter a valid email address';

  @override
  String get passwordRequired => 'Enter your password';

  @override
  String passwordTooShort(int min) {
    return 'Use at least $min characters';
  }

  @override
  String get nameRequired => 'Enter your name';

  @override
  String get signInTitle => 'Welcome back';

  @override
  String get signInSubtitle => 'Sign in to manage your projects.';

  @override
  String get signInAction => 'Sign in';

  @override
  String get signUpTitle => 'Create your account';

  @override
  String get signUpAction => 'Create account';

  @override
  String get noAccountPrompt => 'New here? Create an account';

  @override
  String get haveAccountPrompt => 'Already have an account? Sign in';

  @override
  String get magicLinkAction => 'Email me a sign-in link';

  @override
  String get magicLinkSent => 'Check your inbox for the sign-in link.';

  @override
  String get verifyEmailSent =>
      'Account created. Verify your email, then sign in.';

  @override
  String get emailNotVerified => 'Verify your email first. We sent you a link.';

  @override
  String get orgTitle => 'Choose a workspace';

  @override
  String get orgSubtitle => 'Your projects live in a workspace.';

  @override
  String get orgCreateHeading => 'Create a workspace';

  @override
  String get orgNameLabel => 'Workspace name';

  @override
  String get orgNameRequired => 'Enter a workspace name';

  @override
  String get orgSlugLabel => 'Short name (URL)';

  @override
  String get orgSlugInvalid => 'Use lowercase letters, numbers and dashes';

  @override
  String get orgCreateAction => 'Create workspace';

  @override
  String get orgYourWorkspaces => 'Your workspaces';

  @override
  String get navProjects => 'Projects';

  @override
  String get navNotifications => 'Inbox';

  @override
  String get navSettings => 'Settings';

  @override
  String get projectsTitle => 'Projects';

  @override
  String get projectsEmptyTitle => 'No projects yet';

  @override
  String get projectsEmptyBody => 'Create your first project to get started.';

  @override
  String get projectsNew => 'New project';

  @override
  String get projectsLoadMoreFailed => 'Could not load more. Tap to retry.';

  @override
  String get projectsLoadFailed => 'Could not load projects';

  @override
  String get createProjectTitle => 'New project';

  @override
  String get projectNameLabel => 'Name';

  @override
  String get projectNameRequired => 'Enter a project name';

  @override
  String get projectDescriptionLabel => 'Description (optional)';

  @override
  String get projectBudgetLabel => 'Budget';

  @override
  String get projectBudgetRequired => 'Enter a budget greater than zero';

  @override
  String get projectCurrencyLabel => 'Currency';

  @override
  String get createAction => 'Create';

  @override
  String get retry => 'Retry';

  @override
  String get projectCreated => 'Project created';

  @override
  String get projectBudget => 'Budget';

  @override
  String get filesTitle => 'Files';

  @override
  String get filesUpload => 'Upload image';

  @override
  String get filesEmpty => 'Nothing uploaded in this session.';

  @override
  String get fileStatusPending => 'Uploading';

  @override
  String get fileStatusScanning => 'Scanning';

  @override
  String get fileStatusClean => 'Ready';

  @override
  String get fileStatusInfected => 'Blocked';

  @override
  String get fileStatusFailed => 'Failed';

  @override
  String get notificationsTitle => 'Inbox';

  @override
  String get notificationsEmptyTitle => 'You are all caught up';

  @override
  String get notificationsEmptyBody => 'New notifications will show up here.';

  @override
  String get notificationsMarkAll => 'Mark all read';

  @override
  String get notificationsLoadFailed => 'Could not load notifications';

  @override
  String get settingsTitle => 'Settings';

  @override
  String get settingsAppearance => 'Appearance';

  @override
  String get themeSystem => 'System';

  @override
  String get themeLight => 'Light';

  @override
  String get themeDark => 'Dark';

  @override
  String get settingsLanguage => 'Language';

  @override
  String get languageSystem => 'Device language';

  @override
  String get languageEn => 'English';

  @override
  String get languageFa => 'Persian (فارسی)';

  @override
  String get settingsAccount => 'Account';

  @override
  String get settingsSwitchWorkspace => 'Switch workspace';

  @override
  String get settingsSignOut => 'Sign out';

  @override
  String get offlineBanner => 'You are offline';

  @override
  String get splashFailed => 'Could not reach the server';

  @override
  String get genericError => 'Something went wrong';

  @override
  String get welcomeArtLabel => 'Rotating 3D laptop illustration';

  @override
  String get emptyArtLabel => 'Rotating 3D plant illustration';
}
