import 'dart:async';

import 'package:flutter/foundation.dart';
import 'package:flutter/widgets.dart';
import 'package:flutter_localizations/flutter_localizations.dart';
import 'package:intl/intl.dart' as intl;

import 'app_localizations_en.dart';
import 'app_localizations_fa.dart';

// ignore_for_file: type=lint

/// Callers can lookup localized strings with an instance of AppL10n
/// returned by `AppL10n.of(context)`.
///
/// Applications need to include `AppL10n.delegate()` in their app's
/// `localizationDelegates` list, and the locales they support in the app's
/// `supportedLocales` list. For example:
///
/// ```dart
/// import 'l10n/app_localizations.dart';
///
/// return MaterialApp(
///   localizationsDelegates: AppL10n.localizationsDelegates,
///   supportedLocales: AppL10n.supportedLocales,
///   home: MyApplicationHome(),
/// );
/// ```
///
/// ## Update pubspec.yaml
///
/// Please make sure to update your pubspec.yaml to include the following
/// packages:
///
/// ```yaml
/// dependencies:
///   # Internationalization support.
///   flutter_localizations:
///     sdk: flutter
///   intl: any # Use the pinned version from flutter_localizations
///
///   # Rest of dependencies
/// ```
///
/// ## iOS Applications
///
/// iOS applications define key application metadata, including supported
/// locales, in an Info.plist file that is built into the application bundle.
/// To configure the locales supported by your app, you’ll need to edit this
/// file.
///
/// First, open your project’s ios/Runner.xcworkspace Xcode workspace file.
/// Then, in the Project Navigator, open the Info.plist file under the Runner
/// project’s Runner folder.
///
/// Next, select the Information Property List item, select Add Item from the
/// Editor menu, then select Localizations from the pop-up menu.
///
/// Select and expand the newly-created Localizations item then, for each
/// locale your application supports, add a new item and select the locale
/// you wish to add from the pop-up menu in the Value field. This list should
/// be consistent with the languages listed in the AppL10n.supportedLocales
/// property.
abstract class AppL10n {
  AppL10n(String locale)
    : localeName = intl.Intl.canonicalizedLocale(locale.toString());

  final String localeName;

  static AppL10n of(BuildContext context) {
    return Localizations.of<AppL10n>(context, AppL10n)!;
  }

  static const LocalizationsDelegate<AppL10n> delegate = _AppL10nDelegate();

  /// A list of this localizations delegate along with the default localizations
  /// delegates.
  ///
  /// Returns a list of localizations delegates containing this delegate along with
  /// GlobalMaterialLocalizations.delegate, GlobalCupertinoLocalizations.delegate,
  /// and GlobalWidgetsLocalizations.delegate.
  ///
  /// Additional delegates can be added by appending to this list in
  /// MaterialApp. This list does not have to be used at all if a custom list
  /// of delegates is preferred or required.
  static const List<LocalizationsDelegate<dynamic>> localizationsDelegates =
      <LocalizationsDelegate<dynamic>>[
        delegate,
        GlobalMaterialLocalizations.delegate,
        GlobalCupertinoLocalizations.delegate,
        GlobalWidgetsLocalizations.delegate,
      ];

  /// A list of this localizations delegate's supported locales.
  static const List<Locale> supportedLocales = <Locale>[
    Locale('en'),
    Locale('fa'),
  ];

  /// No description provided for @appTitle.
  ///
  /// In en, this message translates to:
  /// **'Kit App'**
  String get appTitle;

  /// No description provided for @emailLabel.
  ///
  /// In en, this message translates to:
  /// **'Email'**
  String get emailLabel;

  /// No description provided for @passwordLabel.
  ///
  /// In en, this message translates to:
  /// **'Password'**
  String get passwordLabel;

  /// No description provided for @nameLabel.
  ///
  /// In en, this message translates to:
  /// **'Name'**
  String get nameLabel;

  /// No description provided for @emailRequired.
  ///
  /// In en, this message translates to:
  /// **'Enter your email'**
  String get emailRequired;

  /// No description provided for @emailInvalid.
  ///
  /// In en, this message translates to:
  /// **'Enter a valid email address'**
  String get emailInvalid;

  /// No description provided for @passwordRequired.
  ///
  /// In en, this message translates to:
  /// **'Enter your password'**
  String get passwordRequired;

  /// No description provided for @passwordTooShort.
  ///
  /// In en, this message translates to:
  /// **'Use at least {min} characters'**
  String passwordTooShort(int min);

  /// No description provided for @nameRequired.
  ///
  /// In en, this message translates to:
  /// **'Enter your name'**
  String get nameRequired;

  /// No description provided for @signInTitle.
  ///
  /// In en, this message translates to:
  /// **'Welcome back'**
  String get signInTitle;

  /// No description provided for @signInSubtitle.
  ///
  /// In en, this message translates to:
  /// **'Sign in to manage your projects.'**
  String get signInSubtitle;

  /// No description provided for @signInAction.
  ///
  /// In en, this message translates to:
  /// **'Sign in'**
  String get signInAction;

  /// No description provided for @signUpTitle.
  ///
  /// In en, this message translates to:
  /// **'Create your account'**
  String get signUpTitle;

  /// No description provided for @signUpAction.
  ///
  /// In en, this message translates to:
  /// **'Create account'**
  String get signUpAction;

  /// No description provided for @noAccountPrompt.
  ///
  /// In en, this message translates to:
  /// **'New here? Create an account'**
  String get noAccountPrompt;

  /// No description provided for @haveAccountPrompt.
  ///
  /// In en, this message translates to:
  /// **'Already have an account? Sign in'**
  String get haveAccountPrompt;

  /// No description provided for @magicLinkAction.
  ///
  /// In en, this message translates to:
  /// **'Email me a sign-in link'**
  String get magicLinkAction;

  /// No description provided for @magicLinkSent.
  ///
  /// In en, this message translates to:
  /// **'Check your inbox for the sign-in link.'**
  String get magicLinkSent;

  /// No description provided for @verifyEmailSent.
  ///
  /// In en, this message translates to:
  /// **'Account created. Verify your email, then sign in.'**
  String get verifyEmailSent;

  /// No description provided for @emailNotVerified.
  ///
  /// In en, this message translates to:
  /// **'Verify your email first. We sent you a link.'**
  String get emailNotVerified;

  /// No description provided for @orgTitle.
  ///
  /// In en, this message translates to:
  /// **'Choose a workspace'**
  String get orgTitle;

  /// No description provided for @orgSubtitle.
  ///
  /// In en, this message translates to:
  /// **'Your projects live in a workspace.'**
  String get orgSubtitle;

  /// No description provided for @orgCreateHeading.
  ///
  /// In en, this message translates to:
  /// **'Create a workspace'**
  String get orgCreateHeading;

  /// No description provided for @orgNameLabel.
  ///
  /// In en, this message translates to:
  /// **'Workspace name'**
  String get orgNameLabel;

  /// No description provided for @orgNameRequired.
  ///
  /// In en, this message translates to:
  /// **'Enter a workspace name'**
  String get orgNameRequired;

  /// No description provided for @orgSlugLabel.
  ///
  /// In en, this message translates to:
  /// **'Short name (URL)'**
  String get orgSlugLabel;

  /// No description provided for @orgSlugInvalid.
  ///
  /// In en, this message translates to:
  /// **'Use lowercase letters, numbers and dashes'**
  String get orgSlugInvalid;

  /// No description provided for @orgCreateAction.
  ///
  /// In en, this message translates to:
  /// **'Create workspace'**
  String get orgCreateAction;

  /// No description provided for @orgYourWorkspaces.
  ///
  /// In en, this message translates to:
  /// **'Your workspaces'**
  String get orgYourWorkspaces;

  /// No description provided for @navProjects.
  ///
  /// In en, this message translates to:
  /// **'Projects'**
  String get navProjects;

  /// No description provided for @navNotifications.
  ///
  /// In en, this message translates to:
  /// **'Inbox'**
  String get navNotifications;

  /// No description provided for @navSettings.
  ///
  /// In en, this message translates to:
  /// **'Settings'**
  String get navSettings;

  /// No description provided for @projectsTitle.
  ///
  /// In en, this message translates to:
  /// **'Projects'**
  String get projectsTitle;

  /// No description provided for @projectsEmptyTitle.
  ///
  /// In en, this message translates to:
  /// **'No projects yet'**
  String get projectsEmptyTitle;

  /// No description provided for @projectsEmptyBody.
  ///
  /// In en, this message translates to:
  /// **'Create your first project to get started.'**
  String get projectsEmptyBody;

  /// No description provided for @projectsNew.
  ///
  /// In en, this message translates to:
  /// **'New project'**
  String get projectsNew;

  /// No description provided for @projectsLoadMoreFailed.
  ///
  /// In en, this message translates to:
  /// **'Could not load more. Tap to retry.'**
  String get projectsLoadMoreFailed;

  /// No description provided for @projectsLoadFailed.
  ///
  /// In en, this message translates to:
  /// **'Could not load projects'**
  String get projectsLoadFailed;

  /// No description provided for @createProjectTitle.
  ///
  /// In en, this message translates to:
  /// **'New project'**
  String get createProjectTitle;

  /// No description provided for @projectNameLabel.
  ///
  /// In en, this message translates to:
  /// **'Name'**
  String get projectNameLabel;

  /// No description provided for @projectNameRequired.
  ///
  /// In en, this message translates to:
  /// **'Enter a project name'**
  String get projectNameRequired;

  /// No description provided for @projectDescriptionLabel.
  ///
  /// In en, this message translates to:
  /// **'Description (optional)'**
  String get projectDescriptionLabel;

  /// No description provided for @projectBudgetLabel.
  ///
  /// In en, this message translates to:
  /// **'Budget'**
  String get projectBudgetLabel;

  /// No description provided for @projectBudgetRequired.
  ///
  /// In en, this message translates to:
  /// **'Enter a budget greater than zero'**
  String get projectBudgetRequired;

  /// No description provided for @projectCurrencyLabel.
  ///
  /// In en, this message translates to:
  /// **'Currency'**
  String get projectCurrencyLabel;

  /// No description provided for @createAction.
  ///
  /// In en, this message translates to:
  /// **'Create'**
  String get createAction;

  /// No description provided for @retry.
  ///
  /// In en, this message translates to:
  /// **'Retry'**
  String get retry;

  /// No description provided for @projectCreated.
  ///
  /// In en, this message translates to:
  /// **'Project created'**
  String get projectCreated;

  /// No description provided for @projectBudget.
  ///
  /// In en, this message translates to:
  /// **'Budget'**
  String get projectBudget;

  /// No description provided for @filesTitle.
  ///
  /// In en, this message translates to:
  /// **'Files'**
  String get filesTitle;

  /// No description provided for @filesUpload.
  ///
  /// In en, this message translates to:
  /// **'Upload image'**
  String get filesUpload;

  /// No description provided for @filesEmpty.
  ///
  /// In en, this message translates to:
  /// **'Nothing uploaded in this session.'**
  String get filesEmpty;

  /// No description provided for @fileStatusPending.
  ///
  /// In en, this message translates to:
  /// **'Uploading'**
  String get fileStatusPending;

  /// No description provided for @fileStatusScanning.
  ///
  /// In en, this message translates to:
  /// **'Scanning'**
  String get fileStatusScanning;

  /// No description provided for @fileStatusClean.
  ///
  /// In en, this message translates to:
  /// **'Ready'**
  String get fileStatusClean;

  /// No description provided for @fileStatusInfected.
  ///
  /// In en, this message translates to:
  /// **'Blocked'**
  String get fileStatusInfected;

  /// No description provided for @fileStatusFailed.
  ///
  /// In en, this message translates to:
  /// **'Failed'**
  String get fileStatusFailed;

  /// No description provided for @notificationsTitle.
  ///
  /// In en, this message translates to:
  /// **'Inbox'**
  String get notificationsTitle;

  /// No description provided for @notificationsEmptyTitle.
  ///
  /// In en, this message translates to:
  /// **'You are all caught up'**
  String get notificationsEmptyTitle;

  /// No description provided for @notificationsEmptyBody.
  ///
  /// In en, this message translates to:
  /// **'New notifications will show up here.'**
  String get notificationsEmptyBody;

  /// No description provided for @notificationsMarkAll.
  ///
  /// In en, this message translates to:
  /// **'Mark all read'**
  String get notificationsMarkAll;

  /// No description provided for @notificationsLoadFailed.
  ///
  /// In en, this message translates to:
  /// **'Could not load notifications'**
  String get notificationsLoadFailed;

  /// No description provided for @settingsTitle.
  ///
  /// In en, this message translates to:
  /// **'Settings'**
  String get settingsTitle;

  /// No description provided for @settingsAppearance.
  ///
  /// In en, this message translates to:
  /// **'Appearance'**
  String get settingsAppearance;

  /// No description provided for @themeSystem.
  ///
  /// In en, this message translates to:
  /// **'System'**
  String get themeSystem;

  /// No description provided for @themeLight.
  ///
  /// In en, this message translates to:
  /// **'Light'**
  String get themeLight;

  /// No description provided for @themeDark.
  ///
  /// In en, this message translates to:
  /// **'Dark'**
  String get themeDark;

  /// No description provided for @settingsLanguage.
  ///
  /// In en, this message translates to:
  /// **'Language'**
  String get settingsLanguage;

  /// No description provided for @languageSystem.
  ///
  /// In en, this message translates to:
  /// **'Device language'**
  String get languageSystem;

  /// No description provided for @languageEn.
  ///
  /// In en, this message translates to:
  /// **'English'**
  String get languageEn;

  /// No description provided for @languageFa.
  ///
  /// In en, this message translates to:
  /// **'Persian (فارسی)'**
  String get languageFa;

  /// No description provided for @settingsAccount.
  ///
  /// In en, this message translates to:
  /// **'Account'**
  String get settingsAccount;

  /// No description provided for @settingsSwitchWorkspace.
  ///
  /// In en, this message translates to:
  /// **'Switch workspace'**
  String get settingsSwitchWorkspace;

  /// No description provided for @settingsSignOut.
  ///
  /// In en, this message translates to:
  /// **'Sign out'**
  String get settingsSignOut;

  /// No description provided for @offlineBanner.
  ///
  /// In en, this message translates to:
  /// **'You are offline'**
  String get offlineBanner;

  /// No description provided for @splashFailed.
  ///
  /// In en, this message translates to:
  /// **'Could not reach the server'**
  String get splashFailed;

  /// No description provided for @genericError.
  ///
  /// In en, this message translates to:
  /// **'Something went wrong'**
  String get genericError;

  /// No description provided for @welcomeArtLabel.
  ///
  /// In en, this message translates to:
  /// **'Rotating 3D laptop illustration'**
  String get welcomeArtLabel;

  /// No description provided for @emptyArtLabel.
  ///
  /// In en, this message translates to:
  /// **'Rotating 3D plant illustration'**
  String get emptyArtLabel;
}

class _AppL10nDelegate extends LocalizationsDelegate<AppL10n> {
  const _AppL10nDelegate();

  @override
  Future<AppL10n> load(Locale locale) {
    return SynchronousFuture<AppL10n>(lookupAppL10n(locale));
  }

  @override
  bool isSupported(Locale locale) =>
      <String>['en', 'fa'].contains(locale.languageCode);

  @override
  bool shouldReload(_AppL10nDelegate old) => false;
}

AppL10n lookupAppL10n(Locale locale) {
  // Lookup logic when only language code is specified.
  switch (locale.languageCode) {
    case 'en':
      return AppL10nEn();
    case 'fa':
      return AppL10nFa();
  }

  throw FlutterError(
    'AppL10n.delegate failed to load unsupported locale "$locale". This is likely '
    'an issue with the localizations generation tool. Please file an issue '
    'on GitHub with a reproducible sample app and the gen-l10n configuration '
    'that was used.',
  );
}
