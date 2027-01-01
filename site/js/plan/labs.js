import { START, addDays } from "../dates.js";

// Every Apprentice and Practitioner lab in PortSwigger's Web Security Academy, in the order I solve them: easy before hard
// inside each topic, and the sixteen that need Burp Suite Professional at the end.
// "# topic, minutes of reading before its first lab", then "title | address | minutes it takes me", with "easy" for
// Apprentice and "exam" for the eight labs PortSwigger names for its exam.
const LIST = `
# Access control, 30
Unprotected admin functionality | access-control/lab-unprotected-admin-functionality | 5 easy
Unprotected admin functionality with unpredictable URL | access-control/lab-unprotected-admin-functionality-with-unpredictable-url | 7 easy
User role controlled by request parameter | access-control/lab-user-role-controlled-by-request-parameter | 8 easy
User role can be modified in user profile | access-control/lab-user-role-can-be-modified-in-user-profile | 10 easy
User ID controlled by request parameter | access-control/lab-user-id-controlled-by-request-parameter | 6 easy
User ID controlled by request parameter, with unpredictable user IDs | access-control/lab-user-id-controlled-by-request-parameter-with-unpredictable-user-ids | 8 easy
User ID controlled by request parameter with data leakage in redirect | access-control/lab-user-id-controlled-by-request-parameter-with-data-leakage-in-redirect | 8 easy
User ID controlled by request parameter with password disclosure | access-control/lab-user-id-controlled-by-request-parameter-with-password-disclosure | 8 easy
Insecure direct object references | access-control/lab-insecure-direct-object-references | 8 easy
URL-based access control can be circumvented | access-control/lab-url-based-access-control-can-be-circumvented | 15
Method-based access control can be circumvented | access-control/lab-method-based-access-control-can-be-circumvented | 15
Multi-step process with no access control on one step | access-control/lab-multi-step-process-with-no-access-control-on-one-step | 15
Referer-based access control | access-control/lab-referer-based-access-control | 12
# Authentication, 30
Username enumeration via different responses | authentication/password-based/lab-username-enumeration-via-different-responses | 12 easy
2FA simple bypass | authentication/multi-factor/lab-2fa-simple-bypass | 6 easy
Password reset broken logic | authentication/other-mechanisms/lab-password-reset-broken-logic | 12 easy
Username enumeration via subtly different responses | authentication/password-based/lab-username-enumeration-via-subtly-different-responses | 20
Username enumeration via response timing | authentication/password-based/lab-username-enumeration-via-response-timing | 30
Broken brute-force protection, IP block | authentication/password-based/lab-broken-bruteforce-protection-ip-block | 30
Username enumeration via account lock | authentication/password-based/lab-username-enumeration-via-account-lock | 25
2FA broken logic | authentication/multi-factor/lab-2fa-broken-logic | 25
Brute-forcing a stay-logged-in cookie | authentication/other-mechanisms/lab-brute-forcing-a-stay-logged-in-cookie | 25 exam
Offline password cracking | authentication/other-mechanisms/lab-offline-password-cracking | 25
Password reset poisoning via middleware | authentication/other-mechanisms/lab-password-reset-poisoning-via-middleware | 20
Password brute-force via password change | authentication/other-mechanisms/lab-password-brute-force-via-password-change | 25
# Business logic, 30
Excessive trust in client-side controls | logic-flaws/examples/lab-logic-flaws-excessive-trust-in-client-side-controls | 8 easy
High-level logic vulnerability | logic-flaws/examples/lab-logic-flaws-high-level | 10 easy
Inconsistent security controls | logic-flaws/examples/lab-logic-flaws-inconsistent-security-controls | 12 easy
Flawed enforcement of business rules | logic-flaws/examples/lab-logic-flaws-flawed-enforcement-of-business-rules | 10 easy
Low-level logic flaw | logic-flaws/examples/lab-logic-flaws-low-level | 30
Inconsistent handling of exceptional input | logic-flaws/examples/lab-logic-flaws-inconsistent-handling-of-exceptional-input | 25
Weak isolation on dual-use endpoint | logic-flaws/examples/lab-logic-flaws-weak-isolation-on-dual-use-endpoint | 15
Insufficient workflow validation | logic-flaws/examples/lab-logic-flaws-insufficient-workflow-validation | 12
Authentication bypass via flawed state machine | logic-flaws/examples/lab-logic-flaws-authentication-bypass-via-flawed-state-machine | 12
Infinite money logic flaw | logic-flaws/examples/lab-logic-flaws-infinite-money | 35
Authentication bypass via encryption oracle | logic-flaws/examples/lab-logic-flaws-authentication-bypass-via-encryption-oracle | 40
# SQL injection, 30
SQL injection vulnerability in WHERE clause allowing retrieval of hidden data | sql-injection/lab-retrieve-hidden-data | 5 easy
SQL injection vulnerability allowing login bypass | sql-injection/lab-login-bypass | 5 easy
SQL injection UNION attack, determining the number of columns returned by the query | sql-injection/union-attacks/lab-determine-number-of-columns | 10
SQL injection UNION attack, finding a column containing text | sql-injection/union-attacks/lab-find-column-containing-text | 10
SQL injection UNION attack, retrieving data from other tables | sql-injection/union-attacks/lab-retrieve-data-from-other-tables | 12
SQL injection UNION attack, retrieving multiple values in a single column | sql-injection/union-attacks/lab-retrieve-multiple-values-in-single-column | 12
SQL injection attack, querying the database type and version on Oracle | sql-injection/examining-the-database/lab-querying-database-version-oracle | 12
SQL injection attack, querying the database type and version on MySQL and Microsoft | sql-injection/examining-the-database/lab-querying-database-version-mysql-microsoft | 12
SQL injection attack, listing the database contents on non-Oracle databases | sql-injection/examining-the-database/lab-listing-database-contents-non-oracle | 20
SQL injection attack, listing the database contents on Oracle | sql-injection/examining-the-database/lab-listing-database-contents-oracle | 20
Blind SQL injection with time delays | sql-injection/blind/lab-time-delays | 8
Blind SQL injection with conditional responses | sql-injection/blind/lab-conditional-responses | 35
Blind SQL injection with time delays and information retrieval | sql-injection/blind/lab-time-delays-info-retrieval | 35
Blind SQL injection with conditional errors | sql-injection/blind/lab-conditional-errors | 35
Visible error-based SQL injection | sql-injection/blind/lab-sql-injection-visible-error-based | 25
SQL injection with filter bypass via XML encoding | sql-injection/lab-sql-injection-with-filter-bypass-via-xml-encoding | 25 exam
# NoSQL injection, 30
Detecting NoSQL injection | nosql-injection/lab-nosql-injection-detection | 10 easy
Exploiting NoSQL operator injection to bypass authentication | nosql-injection/lab-nosql-injection-bypass-authentication | 12 easy
Exploiting NoSQL injection to extract data | nosql-injection/lab-nosql-injection-extract-data | 30
Exploiting NoSQL operator injection to extract unknown fields | nosql-injection/lab-nosql-injection-extract-unknown-fields | 35
# Information disclosure, 15
Information disclosure in error messages | information-disclosure/exploiting/lab-infoleak-in-error-messages | 5 easy
Information disclosure on debug page | information-disclosure/exploiting/lab-infoleak-on-debug-page | 6 easy
Source code disclosure via backup files | information-disclosure/exploiting/lab-infoleak-via-backup-files | 8 easy
Authentication bypass via information disclosure | information-disclosure/exploiting/lab-infoleak-authentication-bypass | 12 easy
Information disclosure in version control history | information-disclosure/exploiting/lab-infoleak-in-version-control-history | 20
# Cross-site scripting, 30
Reflected XSS into HTML context with nothing encoded | cross-site-scripting/reflected/lab-html-context-nothing-encoded | 4 easy
Stored XSS into HTML context with nothing encoded | cross-site-scripting/stored/lab-html-context-nothing-encoded | 5 easy
DOM XSS in document.write sink using source location.search | cross-site-scripting/dom-based/lab-document-write-sink | 8 easy
DOM XSS in innerHTML sink using source location.search | cross-site-scripting/dom-based/lab-innerhtml-sink | 8 easy
DOM XSS in jQuery anchor href attribute sink using location.search source | cross-site-scripting/dom-based/lab-jquery-href-attribute-sink | 8 easy
DOM XSS in jQuery selector sink using a hashchange event | cross-site-scripting/dom-based/lab-jquery-selector-hash-change-event | 15 easy
Reflected XSS into attribute with angle brackets HTML-encoded | cross-site-scripting/contexts/lab-attribute-angle-brackets-html-encoded | 8 easy
Stored XSS into anchor href attribute with double quotes HTML-encoded | cross-site-scripting/contexts/lab-href-attribute-double-quotes-html-encoded | 8 easy
Reflected XSS into a JavaScript string with angle brackets HTML encoded | cross-site-scripting/contexts/lab-javascript-string-angle-brackets-html-encoded | 8 easy
DOM XSS in document.write sink using source location.search inside a select element | cross-site-scripting/dom-based/lab-document-write-sink-inside-select-element | 15
DOM XSS in AngularJS expression with angle brackets and double quotes HTML-encoded | cross-site-scripting/dom-based/lab-angularjs-expression | 15
Reflected DOM XSS | cross-site-scripting/dom-based/lab-dom-xss-reflected | 25
Stored DOM XSS | cross-site-scripting/dom-based/lab-dom-xss-stored | 20
Reflected XSS into HTML context with most tags and attributes blocked | cross-site-scripting/contexts/lab-html-context-with-most-tags-and-attributes-blocked | 30
Reflected XSS into HTML context with all tags blocked except custom ones | cross-site-scripting/contexts/lab-html-context-with-all-standard-tags-blocked | 25
Reflected XSS with some SVG markup allowed | cross-site-scripting/contexts/lab-some-svg-markup-allowed | 20
Reflected XSS in canonical link tag | cross-site-scripting/contexts/lab-canonical-link-tag | 15
Reflected XSS into a JavaScript string with single quote and backslash escaped | cross-site-scripting/contexts/lab-javascript-string-single-quote-backslash-escaped | 15
Reflected XSS into a JavaScript string with angle brackets and double quotes HTML-encoded and single quotes escaped | cross-site-scripting/contexts/lab-javascript-string-angle-brackets-double-quotes-encoded-single-quotes-escaped | 15
Stored XSS into onclick event with angle brackets and double quotes HTML-encoded and single quotes and backslash escaped | cross-site-scripting/contexts/lab-onclick-event-angle-brackets-double-quotes-html-encoded-single-quotes-backslash-escaped | 20
Reflected XSS into a template literal with angle brackets, single, double quotes, backslash and backticks Unicode-escaped | cross-site-scripting/contexts/lab-javascript-template-literal-angle-brackets-single-double-quotes-backslash-backticks-escaped | 10
Exploiting XSS to bypass CSRF defenses | cross-site-scripting/exploiting/lab-perform-csrf | 30
# DOM-based vulnerabilities, 30
DOM-based open redirection | dom-based/open-redirection/lab-dom-open-redirection | 10
DOM-based cookie manipulation | dom-based/cookie-manipulation/lab-dom-cookie-manipulation | 20
DOM XSS using web messages | dom-based/controlling-the-web-message-source/lab-dom-xss-using-web-messages | 18
DOM XSS using web messages and a JavaScript URL | dom-based/controlling-the-web-message-source/lab-dom-xss-using-web-messages-and-a-javascript-url | 20
DOM XSS using web messages and JSON.parse | dom-based/controlling-the-web-message-source/lab-dom-xss-using-web-messages-and-json-parse | 22
# CSRF, 30
CSRF vulnerability with no defenses | csrf/lab-no-defenses | 10 easy
CSRF where token validation depends on request method | csrf/bypassing-token-validation/lab-token-validation-depends-on-request-method | 10
CSRF where token validation depends on token being present | csrf/bypassing-token-validation/lab-token-validation-depends-on-token-being-present | 10
CSRF where token is not tied to user session | csrf/bypassing-token-validation/lab-token-not-tied-to-user-session | 15
CSRF where token is tied to non-session cookie | csrf/bypassing-token-validation/lab-token-tied-to-non-session-cookie | 25
CSRF where token is duplicated in cookie | csrf/bypassing-token-validation/lab-token-duplicated-in-cookie | 20
CSRF where Referer validation depends on header being present | csrf/bypassing-referer-based-defenses/lab-referer-validation-depends-on-header-being-present | 10
CSRF with broken Referer validation | csrf/bypassing-referer-based-defenses/lab-referer-validation-broken | 15
SameSite Lax bypass via method override | csrf/bypassing-samesite-restrictions/lab-samesite-lax-bypass-via-method-override | 20
SameSite Strict bypass via client-side redirect | csrf/bypassing-samesite-restrictions/lab-samesite-strict-bypass-via-client-side-redirect | 25
SameSite Lax bypass via cookie refresh | csrf/bypassing-samesite-restrictions/lab-samesite-strict-bypass-via-cookie-refresh | 25
# CORS, 15
CORS vulnerability with basic origin reflection | cors/lab-basic-origin-reflection-attack | 15 easy
CORS vulnerability with trusted null origin | cors/lab-null-origin-whitelisted-attack | 15 easy
CORS vulnerability with trusted insecure protocols | cors/lab-breaking-https-attack | 25
# WebSockets, 15
Manipulating WebSocket messages to exploit vulnerabilities | websockets/lab-manipulating-messages-to-exploit-vulnerabilities | 10 easy
Manipulating the WebSocket handshake to exploit vulnerabilities | websockets/lab-manipulating-handshake-to-exploit-vulnerabilities | 20
Cross-site WebSocket hijacking | websockets/cross-site-websocket-hijacking/lab | 25
# Clickjacking, 15
Basic clickjacking with CSRF token protection | clickjacking/lab-basic-csrf-protected | 12 easy
Clickjacking with form input data prefilled from a URL parameter | clickjacking/lab-prefilled-form-input | 10 easy
Clickjacking with a frame buster script | clickjacking/lab-frame-buster-script | 10 easy
Exploiting clickjacking vulnerability to trigger DOM-based XSS | clickjacking/lab-exploiting-to-trigger-dom-based-xss | 15
Multistep clickjacking | clickjacking/lab-multistep | 15
# SSRF, 30
Basic SSRF against the local server | ssrf/lab-basic-ssrf-against-localhost | 8 easy
Basic SSRF against another back-end system | ssrf/lab-basic-ssrf-against-backend-system | 15 easy
SSRF with blacklist-based input filter | ssrf/lab-ssrf-with-blacklist-filter | 20 exam
SSRF with filter bypass via open redirection vulnerability | ssrf/lab-ssrf-filter-bypass-via-open-redirection | 20
# XXE injection, 30
Exploiting XXE using external entities to retrieve files | xxe/lab-exploiting-xxe-to-retrieve-files | 8 easy
Exploiting XXE to perform SSRF attacks | xxe/lab-exploiting-xxe-to-perform-ssrf | 12 easy
Exploiting XInclude to retrieve files | xxe/lab-xinclude-attack | 12
Exploiting XXE via image file upload | xxe/lab-xxe-via-file-upload | 20
Exploiting blind XXE to retrieve data via error messages | xxe/blind/lab-xxe-with-data-retrieval-via-error-messages | 25
# OS command injection, 15
OS command injection, simple case | os-command-injection/lab-simple | 5 easy
Blind OS command injection with time delays | os-command-injection/lab-blind-time-delays | 10
Blind OS command injection with output redirection | os-command-injection/lab-blind-output-redirection | 15
# Path traversal, 15
File path traversal, simple case | file-path-traversal/lab-simple | 4 easy
File path traversal, traversal sequences blocked with absolute path bypass | file-path-traversal/lab-absolute-path-bypass | 5
File path traversal, traversal sequences stripped non-recursively | file-path-traversal/lab-sequences-stripped-non-recursively | 6
File path traversal, traversal sequences stripped with superfluous URL-decode | file-path-traversal/lab-superfluous-url-decode | 10
File path traversal, validation of start of path | file-path-traversal/lab-validate-start-of-path | 6
File path traversal, validation of file extension with null byte bypass | file-path-traversal/lab-validate-file-extension-null-byte-bypass | 6
# File upload, 30
Remote code execution via web shell upload | file-upload/lab-file-upload-remote-code-execution-via-web-shell-upload | 10 easy
Web shell upload via Content-Type restriction bypass | file-upload/lab-file-upload-web-shell-upload-via-content-type-restriction-bypass | 8 easy
Web shell upload via path traversal | file-upload/lab-file-upload-web-shell-upload-via-path-traversal | 18
Web shell upload via extension blacklist bypass | file-upload/lab-file-upload-web-shell-upload-via-extension-blacklist-bypass | 20
Web shell upload via obfuscated file extension | file-upload/lab-file-upload-web-shell-upload-via-obfuscated-file-extension | 12
Remote code execution via polyglot web shell upload | file-upload/lab-file-upload-remote-code-execution-via-polyglot-web-shell-upload | 20
# Server-side template injection, 30
Basic server-side template injection | server-side-template-injection/exploiting/lab-server-side-template-injection-basic | 15
Basic server-side template injection (code context) | server-side-template-injection/exploiting/lab-server-side-template-injection-basic-code-context | 20
Server-side template injection using documentation | server-side-template-injection/exploiting/lab-server-side-template-injection-using-documentation | 25
Server-side template injection in an unknown language with a documented exploit | server-side-template-injection/exploiting/lab-server-side-template-injection-in-an-unknown-language-with-a-documented-exploit | 25
Server-side template injection with information disclosure via user-supplied objects | server-side-template-injection/exploiting/lab-server-side-template-injection-with-information-disclosure-via-user-supplied-objects | 20
# JWT, 30
JWT authentication bypass via unverified signature | jwt/lab-jwt-authentication-bypass-via-unverified-signature | 12 easy
JWT authentication bypass via flawed signature verification | jwt/lab-jwt-authentication-bypass-via-flawed-signature-verification | 10 easy
JWT authentication bypass via weak signing key | jwt/lab-jwt-authentication-bypass-via-weak-signing-key | 20
JWT authentication bypass via jwk header injection | jwt/lab-jwt-authentication-bypass-via-jwk-header-injection | 20
JWT authentication bypass via jku header injection | jwt/lab-jwt-authentication-bypass-via-jku-header-injection | 25
JWT authentication bypass via kid header path traversal | jwt/lab-jwt-authentication-bypass-via-kid-header-path-traversal | 20
# OAuth, 30
Authentication bypass via OAuth implicit flow | oauth/lab-oauth-authentication-bypass-via-oauth-implicit-flow | 12 easy
Forced OAuth profile linking | oauth/lab-oauth-forced-oauth-profile-linking | 25 exam
OAuth account hijacking via redirect_uri | oauth/lab-oauth-account-hijacking-via-redirect-uri | 25
Stealing OAuth access tokens via an open redirect | oauth/lab-oauth-stealing-oauth-access-tokens-via-an-open-redirect | 40
# API testing, 30
Exploiting an API endpoint using documentation | api-testing/lab-exploiting-api-endpoint-using-documentation | 8 easy
Finding and exploiting an unused API endpoint | api-testing/lab-exploiting-unused-api-endpoint | 20
Exploiting a mass assignment vulnerability | api-testing/lab-exploiting-mass-assignment-vulnerability | 15
Exploiting server-side parameter pollution in a query string | api-testing/server-side-parameter-pollution/lab-exploiting-server-side-parameter-pollution-in-query-string | 30
# GraphQL, 30
Accessing private GraphQL posts | graphql/lab-graphql-reading-private-posts | 15 easy
Accidental exposure of private GraphQL fields | graphql/lab-graphql-accidental-field-exposure | 15
Finding a hidden GraphQL endpoint | graphql/lab-graphql-find-the-endpoint | 30
Bypassing GraphQL brute force protections | graphql/lab-graphql-brute-force-protection-bypass | 25
Performing CSRF exploits over GraphQL | graphql/lab-graphql-csrf-via-graphql-api | 25
# Insecure deserialization, 30
Modifying serialized objects | deserialization/exploiting/lab-deserialization-modifying-serialized-objects | 12 easy
Modifying serialized data types | deserialization/exploiting/lab-deserialization-modifying-serialized-data-types | 20
Using application functionality to exploit insecure deserialization | deserialization/exploiting/lab-deserialization-using-application-functionality-to-exploit-insecure-deserialization | 12
Arbitrary object injection in PHP | deserialization/exploiting/lab-deserialization-arbitrary-object-injection-in-php | 30
Exploiting Java deserialization with Apache Commons | deserialization/exploiting/lab-deserialization-exploiting-java-deserialization-with-apache-commons | 30
Exploiting PHP deserialization with a pre-built gadget chain | deserialization/exploiting/lab-deserialization-exploiting-php-deserialization-with-a-pre-built-gadget-chain | 35
Exploiting Ruby deserialization using a documented gadget chain | deserialization/exploiting/lab-deserialization-exploiting-ruby-deserialization-using-a-documented-gadget-chain | 25
# Race conditions, 30
Limit overrun race conditions | race-conditions/lab-race-conditions-limit-overrun | 20 easy
Bypassing rate limits via race conditions | race-conditions/lab-race-conditions-bypassing-rate-limits | 35
Multi-endpoint race conditions | race-conditions/lab-race-conditions-multi-endpoint | 30
Single-endpoint race conditions | race-conditions/lab-race-conditions-single-endpoint | 30
Exploiting time-sensitive vulnerabilities | race-conditions/lab-race-conditions-exploiting-time-sensitive-vulnerabilities | 30
# HTTP request smuggling, 30
HTTP request smuggling, basic CL.TE vulnerability | request-smuggling/lab-basic-cl-te | 25
HTTP request smuggling, basic TE.CL vulnerability | request-smuggling/lab-basic-te-cl | 25
HTTP request smuggling, obfuscating the TE header | request-smuggling/lab-obfuscating-te-header | 20
HTTP request smuggling, confirming a CL.TE vulnerability via differential responses | request-smuggling/finding/lab-confirming-cl-te-via-differential-responses | 15
HTTP request smuggling, confirming a TE.CL vulnerability via differential responses | request-smuggling/finding/lab-confirming-te-cl-via-differential-responses | 20
Exploiting HTTP request smuggling to bypass front-end security controls, CL.TE vulnerability | request-smuggling/exploiting/lab-bypass-front-end-controls-cl-te | 25
Exploiting HTTP request smuggling to bypass front-end security controls, TE.CL vulnerability | request-smuggling/exploiting/lab-bypass-front-end-controls-te-cl | 25
Exploiting HTTP request smuggling to reveal front-end request rewriting | request-smuggling/exploiting/lab-reveal-front-end-request-rewriting | 30
Exploiting HTTP request smuggling to capture other users' requests | request-smuggling/exploiting/lab-capture-other-users-requests | 35 exam
Exploiting HTTP request smuggling to deliver reflected XSS | request-smuggling/exploiting/lab-deliver-reflected-xss | 30
CL.0 request smuggling | request-smuggling/browser/cl-0/lab-cl-0-request-smuggling | 30
H2.CL request smuggling | request-smuggling/advanced/lab-request-smuggling-h2-cl-request-smuggling | 30
Response queue poisoning via H2.TE request smuggling | request-smuggling/advanced/response-queue-poisoning/lab-request-smuggling-h2-response-queue-poisoning-via-te-request-smuggling | 35
HTTP/2 request smuggling via CRLF injection | request-smuggling/advanced/lab-request-smuggling-h2-request-smuggling-via-crlf-injection | 35
HTTP/2 request splitting via CRLF injection | request-smuggling/advanced/lab-request-smuggling-h2-request-splitting-via-crlf-injection | 35
# HTTP Host header attacks, 30
Basic password reset poisoning | host-header/exploiting/password-reset-poisoning/lab-host-header-basic-password-reset-poisoning | 12 easy
Host header authentication bypass | host-header/exploiting/lab-host-header-authentication-bypass | 6 easy
Web cache poisoning via ambiguous requests | host-header/exploiting/lab-host-header-web-cache-poisoning-via-ambiguous-requests | 30
Host validation bypass via connection state attack | host-header/exploiting/lab-host-header-host-validation-bypass-via-connection-state-attack | 25
# Web cache poisoning, 30
Web cache poisoning with an unkeyed header | web-cache-poisoning/exploiting-design-flaws/lab-web-cache-poisoning-with-an-unkeyed-header | 25
Web cache poisoning with an unkeyed cookie | web-cache-poisoning/exploiting-design-flaws/lab-web-cache-poisoning-with-an-unkeyed-cookie | 15
Web cache poisoning with multiple headers | web-cache-poisoning/exploiting-design-flaws/lab-web-cache-poisoning-with-multiple-headers | 25
Targeted web cache poisoning using an unknown header | web-cache-poisoning/exploiting-design-flaws/lab-web-cache-poisoning-targeted-using-an-unknown-header | 30
Web cache poisoning via an unkeyed query string | web-cache-poisoning/exploiting-implementation-flaws/lab-web-cache-poisoning-unkeyed-query | 20
Web cache poisoning via an unkeyed query parameter | web-cache-poisoning/exploiting-implementation-flaws/lab-web-cache-poisoning-unkeyed-param | 15
Parameter cloaking | web-cache-poisoning/exploiting-implementation-flaws/lab-web-cache-poisoning-param-cloaking | 25
Web cache poisoning via a fat GET request | web-cache-poisoning/exploiting-implementation-flaws/lab-web-cache-poisoning-fat-get | 15
URL normalization | web-cache-poisoning/exploiting-implementation-flaws/lab-web-cache-poisoning-normalization | 15
# Web cache deception, 30
Exploiting path mapping for web cache deception | web-cache-deception/lab-wcd-exploiting-path-mapping | 20 easy
Exploiting path delimiters for web cache deception | web-cache-deception/lab-wcd-exploiting-path-delimiters | 25
Exploiting origin server normalization for web cache deception | web-cache-deception/lab-wcd-exploiting-origin-server-normalization | 25
Exploiting cache server normalization for web cache deception | web-cache-deception/lab-wcd-exploiting-cache-server-normalization | 25
# Prototype pollution, 30
DOM XSS via client-side prototype pollution | prototype-pollution/client-side/lab-prototype-pollution-dom-xss-via-client-side-prototype-pollution | 20
DOM XSS via an alternative prototype pollution vector | prototype-pollution/client-side/lab-prototype-pollution-dom-xss-via-an-alternative-prototype-pollution-vector | 20
Client-side prototype pollution via browser APIs | prototype-pollution/client-side/browser-apis/lab-prototype-pollution-client-side-prototype-pollution-via-browser-apis | 20
Client-side prototype pollution via flawed sanitization | prototype-pollution/client-side/lab-prototype-pollution-client-side-prototype-pollution-via-flawed-sanitization | 15
Client-side prototype pollution in third-party libraries | prototype-pollution/client-side/lab-prototype-pollution-client-side-prototype-pollution-in-third-party-libraries | 20
Privilege escalation via server-side prototype pollution | prototype-pollution/server-side/lab-privilege-escalation-via-server-side-prototype-pollution | 20
Detecting server-side prototype pollution without polluted property reflection | prototype-pollution/server-side/lab-detecting-server-side-prototype-pollution-without-polluted-property-reflection | 20
Bypassing flawed input filters for server-side prototype pollution | prototype-pollution/server-side/lab-bypassing-flawed-input-filters-for-server-side-prototype-pollution | 20
Remote code execution via server-side prototype pollution | prototype-pollution/server-side/lab-remote-code-execution-via-server-side-prototype-pollution | 30
# Web LLM attacks, 30
Exploiting LLM APIs with excessive agency | llm-attacks/lab-exploiting-llm-apis-with-excessive-agency | 12 easy
Exploiting AI agents to perform destructive actions | llm-attacks/ai-powered-scanner-vulnerabilities/lab-indirect-prompt-injection-via-ai-powered-scan | 15 easy
Exploiting AI agents to exfiltrate sensitive information | llm-attacks/ai-powered-scanner-vulnerabilities/lab-sensitive-information-exfiltration | 15 easy
Exploiting vulnerabilities in LLM APIs | llm-attacks/lab-exploiting-vulnerabilities-in-llm-apis | 25
Indirect prompt injection | llm-attacks/lab-indirect-prompt-injection | 25
Bypassing AI scanner defenses to exfiltrate sensitive information | llm-attacks/ai-powered-scanner-vulnerabilities/lab-bypassing-ai-scanner-defenses-to-exfiltrate-sensitive-information | 25
Exploiting AI agents to trigger secondary vulnerabilities | llm-attacks/ai-powered-scanner-vulnerabilities/lab-exploiting-target-website-vulnerabilities-to-bypass-restrictions | 30
# MCP server vulnerabilities, 30
SQL injection in an MCP server tool | mcp/lab-sql-injection-in-an-mcp-tool | 15 easy
Broken access control in an MCP server tool | mcp/lab-broken-access-control-in-an-mcp-tool | 12 easy
MCP server hides tools without restricting them | mcp/lab-mcp-server-hides-tools-without-restricting-them | 12 easy
MCP server authentication fails open | mcp/lab-mcp-server-authentication-fails-open | 15
MCP session ID used for authentication | mcp/lab-mcp-session-id-used-for-authentication | 20
# Burp Scanner, 0
Discovering vulnerabilities quickly with targeted scanning | essential-skills/using-burp-scanner-during-manual-testing/lab-discovering-vulnerabilities-quickly-with-targeted-scanning | 25 exam
Scanning non-standard data structures | essential-skills/using-burp-scanner-during-manual-testing/lab-scanning-non-standard-data-structures | 20
# SSRF, 0
Blind SSRF with out-of-band detection | ssrf/blind/lab-out-of-band-detection | 10
# XXE injection, 0
Blind XXE with out-of-band interaction | xxe/blind/lab-xxe-with-out-of-band-interaction | 10
Blind XXE with out-of-band interaction via XML parameter entities | xxe/blind/lab-xxe-with-out-of-band-interaction-using-parameter-entities | 12
Exploiting blind XXE to exfiltrate data using a malicious external DTD | xxe/blind/lab-xxe-with-out-of-band-exfiltration | 20
# OS command injection, 0
Blind OS command injection with out-of-band interaction | os-command-injection/lab-blind-out-of-band | 10
Blind OS command injection with out-of-band data exfiltration | os-command-injection/lab-blind-out-of-band-data-exfiltration | 15
# SQL injection, 0
Blind SQL injection with out-of-band interaction | sql-injection/blind/lab-out-of-band | 12
Blind SQL injection with out-of-band data exfiltration | sql-injection/blind/lab-out-of-band-data-exfiltration | 20 exam
# Cross-site scripting, 0
Exploiting cross-site scripting to steal cookies | cross-site-scripting/exploiting/lab-stealing-cookies | 15 exam
Exploiting cross-site scripting to capture passwords | cross-site-scripting/exploiting/lab-capturing-passwords | 15
# HTTP Host header attacks, 0
Routing-based SSRF | host-header/exploiting/lab-host-header-routing-based-ssrf | 20
SSRF via flawed request parsing | host-header/exploiting/lab-host-header-ssrf-via-flawed-request-parsing | 20
# OAuth, 0
SSRF via OpenID dynamic client registration | oauth/openid/lab-oauth-ssrf-via-openid-dynamic-client-registration | 25
# CSRF, 0
SameSite Strict bypass via sibling domain | csrf/bypassing-samesite-restrictions/lab-samesite-strict-bypass-via-sibling-domain | 35
`;

// How many of them each day takes, from Day 1 on.
const A_DAY = [
  5, 6, 6, 3, 3, 6, 3, 3, 3, 7, 3, 3, 4, 5, 7, 5, 3, 4, 4, 5, 5, 4, 2, 5, 6, 6, 6, 6, 5, 4, 4, 4, 3, 3, 3, 3, 3, 3, 3,
  2, 2, 2, 3, 1, 2, 2, 2, 2, 1, 3, 2, 3, 3, 3, 2, 2, 3, 2, 3, 4, 2, 3, 3, 3, 3, 4, 4, 2
];

const ACADEMY = "https://portswigger.net/web-security/";
const NOTE = 5; // minutes for my own note after a lab: where the bug was, what worked, what I had to change

export const LABS = [];
let topic = "",
  read = 0;
for (const line of LIST.trim().split("\n")) {
  if (line.startsWith("# ")) {
    [topic, read] = line.slice(2).split(", ");
    continue;
  }
  const [title, path, time] = line.split(" | "),
    [min, mark] = time.split(" ");
  const no = LABS.length + 1;
  LABS.push({
    id: "lab:" + no,
    no,
    topic,
    title,
    url: ACADEMY + path,
    min: Number(min) + NOTE,
    mark,
    read: Number(read)
  });
  read = 0;
}
let from = 0;
const BY_DAY = new Map(
  A_DAY.map((labs, i) => {
    const day = addDays(START, i),
      list = LABS.slice(from, (from += labs));
    for (const lab of list) lab.day = day;
    return [day, list];
  })
);

// The labs of a day, and none once all of them are solved.
export const labsOn = (day) => BY_DAY.get(day) || [];
