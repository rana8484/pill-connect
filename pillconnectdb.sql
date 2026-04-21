--
-- PostgreSQL database dump
--

\restrict 6yX1fHyekBKPj4cEuwa2NAie8JXgbXNdjjXkaWIwcBmVls7WJUZCslPxsyBomW8

-- Dumped from database version 17.6
-- Dumped by pg_dump version 17.6

-- Started on 2025-12-17 22:09:06

SET statement_timeout = 0;
SET lock_timeout = 0;
SET idle_in_transaction_session_timeout = 0;
SET transaction_timeout = 0;
SET client_encoding = 'UTF8';
SET standard_conforming_strings = on;
SELECT pg_catalog.set_config('search_path', '', false);
SET check_function_bodies = false;
SET xmloption = content;
SET client_min_messages = warning;
SET row_security = off;

--
-- TOC entry 874 (class 1247 OID 16637)
-- Name: donation_requests_status_enum; Type: TYPE; Schema: public; Owner: postgres
--

CREATE TYPE public.donation_requests_status_enum AS ENUM (
    'pending',
    'accepted',
    'rejected',
    'received',
    'cancelled'
);


ALTER TYPE public.donation_requests_status_enum OWNER TO postgres;

--
-- TOC entry 880 (class 1247 OID 24776)
-- Name: notifications_status_enum; Type: TYPE; Schema: public; Owner: postgres
--

CREATE TYPE public.notifications_status_enum AS ENUM (
    'unread',
    'read'
);


ALTER TYPE public.notifications_status_enum OWNER TO postgres;

--
-- TOC entry 886 (class 1247 OID 24806)
-- Name: notifications_type_enum; Type: TYPE; Schema: public; Owner: postgres
--

CREATE TYPE public.notifications_type_enum AS ENUM (
    'medication_expired',
    'announcement'
);


ALTER TYPE public.notifications_type_enum OWNER TO postgres;

--
-- TOC entry 877 (class 1247 OID 16658)
-- Name: pharmacy_medications_status_enum; Type: TYPE; Schema: public; Owner: postgres
--

CREATE TYPE public.pharmacy_medications_status_enum AS ENUM (
    'available',
    'dispensed',
    'expired'
);


ALTER TYPE public.pharmacy_medications_status_enum OWNER TO postgres;

--
-- TOC entry 892 (class 1247 OID 24847)
-- Name: user_medications_status_enum; Type: TYPE; Schema: public; Owner: postgres
--

CREATE TYPE public.user_medications_status_enum AS ENUM (
    'active',
    'available_for_donation',
    'donated',
    'expired'
);


ALTER TYPE public.user_medications_status_enum OWNER TO postgres;

SET default_tablespace = '';

SET default_table_access_method = heap;

--
-- TOC entry 226 (class 1259 OID 16614)
-- Name: donation_requests; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.donation_requests (
    id integer NOT NULL,
    status public.donation_requests_status_enum DEFAULT 'pending'::public.donation_requests_status_enum NOT NULL,
    user_id integer,
    pharmacy_id integer,
    usermed_id integer,
    "createdAt" timestamp without time zone DEFAULT now(),
    "updatedAt" timestamp without time zone DEFAULT now()
);


ALTER TABLE public.donation_requests OWNER TO postgres;

--
-- TOC entry 225 (class 1259 OID 16613)
-- Name: donation_requests_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.donation_requests_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.donation_requests_id_seq OWNER TO postgres;

--
-- TOC entry 4909 (class 0 OID 0)
-- Dependencies: 225
-- Name: donation_requests_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.donation_requests_id_seq OWNED BY public.donation_requests.id;


--
-- TOC entry 228 (class 1259 OID 24782)
-- Name: notifications; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.notifications (
    id integer NOT NULL,
    type public.notifications_type_enum NOT NULL,
    title character varying NOT NULL,
    message text NOT NULL,
    status public.notifications_status_enum DEFAULT 'unread'::public.notifications_status_enum NOT NULL,
    user_id integer,
    pharmacy_id integer,
    metadata jsonb DEFAULT '{}'::jsonb,
    "createdAt" timestamp without time zone DEFAULT now() NOT NULL,
    dismissed boolean DEFAULT false NOT NULL
);


ALTER TABLE public.notifications OWNER TO postgres;

--
-- TOC entry 227 (class 1259 OID 24781)
-- Name: notifications_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.notifications_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.notifications_id_seq OWNER TO postgres;

--
-- TOC entry 4910 (class 0 OID 0)
-- Dependencies: 227
-- Name: notifications_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.notifications_id_seq OWNED BY public.notifications.id;


--
-- TOC entry 224 (class 1259 OID 16555)
-- Name: pharmacies; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.pharmacies (
    id integer NOT NULL,
    name character varying NOT NULL,
    email character varying NOT NULL,
    password character varying,
    latitude numeric(10,7) NOT NULL,
    longitude numeric(10,7) NOT NULL,
    "createdAt" timestamp without time zone DEFAULT now() NOT NULL,
    phone character varying DEFAULT '0000000000'::character varying NOT NULL,
    "resetOtpHash" text,
    "resetOtpExpiry" timestamp with time zone,
    "refreshToken" text,
    "refreshTokenExpiry" timestamp with time zone
);


ALTER TABLE public.pharmacies OWNER TO postgres;

--
-- TOC entry 223 (class 1259 OID 16554)
-- Name: pharmacies_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.pharmacies_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.pharmacies_id_seq OWNER TO postgres;

--
-- TOC entry 4911 (class 0 OID 0)
-- Dependencies: 223
-- Name: pharmacies_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.pharmacies_id_seq OWNED BY public.pharmacies.id;


--
-- TOC entry 222 (class 1259 OID 16543)
-- Name: pharmacy_medications; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.pharmacy_medications (
    id integer NOT NULL,
    name character varying NOT NULL,
    type character varying NOT NULL,
    dose character varying NOT NULL,
    "expiryDate" date NOT NULL,
    quantity integer DEFAULT 0 NOT NULL,
    "createdAt" timestamp without time zone DEFAULT now() NOT NULL,
    "pharmacyId" integer,
    status public.pharmacy_medications_status_enum DEFAULT 'available'::public.pharmacy_medications_status_enum NOT NULL
);


ALTER TABLE public.pharmacy_medications OWNER TO postgres;

--
-- TOC entry 221 (class 1259 OID 16542)
-- Name: pharmacy_medications_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.pharmacy_medications_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.pharmacy_medications_id_seq OWNER TO postgres;

--
-- TOC entry 4912 (class 0 OID 0)
-- Dependencies: 221
-- Name: pharmacy_medications_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.pharmacy_medications_id_seq OWNED BY public.pharmacy_medications.id;


--
-- TOC entry 230 (class 1259 OID 24819)
-- Name: system_configs; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.system_configs (
    id integer NOT NULL,
    "allowNewRegistrations" boolean DEFAULT true NOT NULL,
    "allowDonations" boolean DEFAULT true NOT NULL,
    "createdAt" timestamp without time zone DEFAULT now() NOT NULL,
    "updatedAt" timestamp without time zone DEFAULT now() NOT NULL
);


ALTER TABLE public.system_configs OWNER TO postgres;

--
-- TOC entry 229 (class 1259 OID 24818)
-- Name: system_configs_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.system_configs_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.system_configs_id_seq OWNER TO postgres;

--
-- TOC entry 4913 (class 0 OID 0)
-- Dependencies: 229
-- Name: system_configs_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.system_configs_id_seq OWNED BY public.system_configs.id;


--
-- TOC entry 218 (class 1259 OID 16516)
-- Name: user_medications; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.user_medications (
    id integer NOT NULL,
    name character varying NOT NULL,
    type character varying NOT NULL,
    dose character varying NOT NULL,
    "expiryDate" date NOT NULL,
    quantity integer DEFAULT 1 NOT NULL,
    "createdAt" timestamp without time zone DEFAULT now() NOT NULL,
    "userId" integer,
    status public.user_medications_status_enum DEFAULT 'active'::public.user_medications_status_enum NOT NULL
);


ALTER TABLE public.user_medications OWNER TO postgres;

--
-- TOC entry 217 (class 1259 OID 16515)
-- Name: user_medications_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.user_medications_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.user_medications_id_seq OWNER TO postgres;

--
-- TOC entry 4914 (class 0 OID 0)
-- Dependencies: 217
-- Name: user_medications_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.user_medications_id_seq OWNED BY public.user_medications.id;


--
-- TOC entry 220 (class 1259 OID 16528)
-- Name: users; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.users (
    id integer NOT NULL,
    "fullName" character varying NOT NULL,
    email character varying NOT NULL,
    password character varying,
    role character varying DEFAULT 'user'::character varying NOT NULL,
    phone character varying NOT NULL,
    "dateOfBirth" date,
    "createdAt" timestamp without time zone DEFAULT now() NOT NULL,
    "resetOtpHash" text,
    "resetOtpExpiry" timestamp with time zone,
    "refreshToken" text,
    "refreshTokenExpiry" timestamp with time zone,
    "faceDescriptor" text,
    "faceRecognitionEnabled" boolean DEFAULT false NOT NULL,
    "faceEnrollmentDate" timestamp with time zone,
    "faceLoginAttempts" integer DEFAULT 0 NOT NULL,
    "faceLockoutUntil" timestamp with time zone
);


ALTER TABLE public.users OWNER TO postgres;

--
-- TOC entry 219 (class 1259 OID 16527)
-- Name: users_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.users_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.users_id_seq OWNER TO postgres;

--
-- TOC entry 4915 (class 0 OID 0)
-- Dependencies: 219
-- Name: users_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.users_id_seq OWNED BY public.users.id;


--
-- TOC entry 4702 (class 2604 OID 16617)
-- Name: donation_requests id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.donation_requests ALTER COLUMN id SET DEFAULT nextval('public.donation_requests_id_seq'::regclass);


--
-- TOC entry 4706 (class 2604 OID 24785)
-- Name: notifications id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.notifications ALTER COLUMN id SET DEFAULT nextval('public.notifications_id_seq'::regclass);


--
-- TOC entry 4699 (class 2604 OID 16558)
-- Name: pharmacies id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.pharmacies ALTER COLUMN id SET DEFAULT nextval('public.pharmacies_id_seq'::regclass);


--
-- TOC entry 4695 (class 2604 OID 16546)
-- Name: pharmacy_medications id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.pharmacy_medications ALTER COLUMN id SET DEFAULT nextval('public.pharmacy_medications_id_seq'::regclass);


--
-- TOC entry 4711 (class 2604 OID 24822)
-- Name: system_configs id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.system_configs ALTER COLUMN id SET DEFAULT nextval('public.system_configs_id_seq'::regclass);


--
-- TOC entry 4686 (class 2604 OID 16519)
-- Name: user_medications id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.user_medications ALTER COLUMN id SET DEFAULT nextval('public.user_medications_id_seq'::regclass);


--
-- TOC entry 4690 (class 2604 OID 16531)
-- Name: users id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.users ALTER COLUMN id SET DEFAULT nextval('public.users_id_seq'::regclass);


--
-- TOC entry 4899 (class 0 OID 16614)
-- Dependencies: 226
-- Data for Name: donation_requests; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.donation_requests (id, status, user_id, pharmacy_id, usermed_id, "createdAt", "updatedAt") FROM stdin;
9	rejected	5	4	19	2025-12-07 23:51:44.880673	2025-12-13 01:08:40.970172
11	rejected	5	4	19	2025-12-07 23:51:44.880673	2025-12-13 01:08:40.970172
12	cancelled	5	4	22	2025-12-07 23:51:44.880673	2025-12-13 01:08:40.970172
24	rejected	12	6	36	2025-12-07 23:51:44.880673	2025-12-17 21:31:57.370541
14	cancelled	11	6	31	2025-12-07 23:51:44.880673	2025-12-17 21:32:40.141983
17	rejected	10	6	20	2025-12-07 23:51:44.880673	2025-12-13 01:08:40.970172
16	rejected	5	6	19	2025-12-07 23:51:44.880673	2025-12-13 01:08:40.970172
15	cancelled	11	6	35	2025-12-07 23:51:44.880673	2025-12-13 01:08:40.970172
18	cancelled	12	6	36	2025-12-07 23:51:44.880673	2025-12-13 01:08:40.970172
21	cancelled	12	6	38	2025-12-07 23:51:44.880673	2025-12-13 01:08:40.970172
20	cancelled	12	5	36	2025-12-07 23:51:44.880673	2025-12-13 01:08:40.970172
19	cancelled	12	5	37	2025-12-07 23:51:44.880673	2025-12-13 01:08:40.970172
25	rejected	12	6	39	2025-12-07 23:51:44.880673	2025-12-13 01:08:40.970172
22	rejected	12	6	38	2025-12-07 23:51:44.880673	2025-12-13 01:08:40.970172
23	rejected	12	6	37	2025-12-07 23:51:44.880673	2025-12-13 01:08:40.970172
27	received	12	6	39	2025-12-07 23:51:44.880673	2025-12-13 01:08:40.970172
32	pending	28	18	47	2025-12-07 23:51:44.880673	2025-12-13 01:08:40.970172
30	received	28	18	50	2025-12-07 23:51:44.880673	2025-12-13 01:08:40.970172
31	rejected	28	18	49	2025-12-07 23:51:44.880673	2025-12-13 01:08:40.970172
34	received	30	21	56	2025-12-09 00:59:09.316827	2025-12-13 01:08:40.970172
35	received	36	21	65	2025-12-12 21:49:31.397492	2025-12-13 01:08:40.970172
3	rejected	2	4	5	2025-12-07 23:51:44.880673	2025-12-11 01:08:40.970172
6	rejected	5	4	16	2025-12-07 23:51:44.880673	2025-12-11 01:08:40.970172
7	cancelled	10	4	17	2025-12-07 23:51:44.880673	2025-12-11 01:08:40.970172
8	received	10	5	18	2025-12-07 23:51:44.880673	2025-12-11 01:08:40.970172
10	received	5	4	19	2025-12-07 23:51:44.880673	2025-12-11 01:08:40.970172
26	received	12	6	40	2025-12-07 23:51:44.880673	2025-12-11 01:08:40.970172
36	received	36	21	66	2025-12-13 01:50:07.078656	2025-12-13 01:54:54.584855
37	received	36	21	67	2025-12-13 01:59:11.44103	2025-12-13 02:00:04.705016
13	received	5	4	22	2025-12-07 23:51:44.880673	2025-12-11 01:08:40.970172
28	received	12	6	38	2025-12-07 23:51:44.880673	2025-12-11 01:08:40.970172
29	received	28	18	44	2025-12-07 23:51:44.880673	2025-12-11 01:08:40.970172
39	received	36	21	68	2025-12-13 02:45:41.091066	2025-12-13 02:46:30.361064
40	received	36	21	69	2025-12-16 21:45:38.197336	2025-12-16 21:49:21.577909
\.


--
-- TOC entry 4901 (class 0 OID 24782)
-- Dependencies: 228
-- Data for Name: notifications; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.notifications (id, type, title, message, status, user_id, pharmacy_id, metadata, "createdAt", dismissed) FROM stdin;
24	medication_expired	Medication Expired	Your medication "Rinisona" has expired. Please dispose of it properly.	unread	5	\N	{"type": "user_medication", "medicationId": 14, "medicationName": "Rinisona"}	2025-12-13 00:16:55.80537	f
25	medication_expired	Medication Expired	Your medication "Glucofage" has expired. Please dispose of it properly.	unread	10	\N	{"type": "user_medication", "medicationId": 23, "medicationName": "Glucofage"}	2025-12-13 00:16:55.810525	f
26	medication_expired	Medication Expired	Your medication "Liponorm" has expired. Please dispose of it properly.	unread	11	\N	{"type": "user_medication", "medicationId": 26, "medicationName": "Liponorm"}	2025-12-13 00:16:55.816458	f
27	medication_expired	Medication Expired	Your medication "Invanz" has expired. Please dispose of it properly.	unread	11	\N	{"type": "user_medication", "medicationId": 27, "medicationName": "Invanz"}	2025-12-13 00:16:55.822074	f
28	medication_expired	Medication Expired	Your medication "Ginkomax" has expired. Please dispose of it properly.	unread	12	\N	{"type": "user_medication", "medicationId": 42, "medicationName": "Ginkomax"}	2025-12-13 00:16:55.827692	f
29	medication_expired	Medication Expired	Your medication "Preterax" has expired. Please dispose of it properly.	unread	28	\N	{"type": "user_medication", "medicationId": 43, "medicationName": "Preterax"}	2025-12-13 00:16:55.832514	f
20	medication_expired	Medication Expired	Your medication "Physiomer" has expired. Please dispose of it properly.	unread	30	\N	{"type": "user_medication", "medicationId": 60, "medicationName": "Physiomer"}	2025-12-11 15:20:10.154318	f
18	medication_expired	Medication Expired	Your medication "MagneB6" has expired. Please dispose of it properly.	unread	30	\N	{"type": "user_medication", "medicationId": 59, "medicationName": "MagneB6"}	2025-12-11 04:37:49.978539	t
23	medication_expired	Medication Expired	Your medication "Aspirin" has expired. Please dispose of it properly.	unread	2	\N	{"type": "user_medication", "medicationId": 6, "medicationName": "Aspirin"}	2025-12-13 00:16:55.791872	f
30	medication_expired	Medication Expired	Your medication "Vitamin D " has expired. Please dispose of it properly.	unread	11	\N	{"type": "user_medication", "medicationId": 34, "medicationName": "Vitamin D "}	2025-12-13 00:16:55.838175	f
31	medication_expired	Medication Expired	Your medication "Advil" has expired. Please dispose of it properly.	unread	12	\N	{"type": "user_medication", "medicationId": 48, "medicationName": "Advil"}	2025-12-13 00:16:55.849338	f
32	medication_expired	Medication Expired	Your medication "Heperona" has expired. Please dispose of it properly.	unread	28	\N	{"type": "user_medication", "medicationId": 49, "medicationName": "Heperona"}	2025-12-13 00:16:55.855851	f
33	medication_expired	Medication Expired	Your medication "Heperona" has expired. Please dispose of it properly.	unread	28	\N	{"type": "user_medication", "medicationId": 49, "medicationName": "Heperona"}	2025-12-13 00:16:55.860708	f
34	medication_expired	Medication Expired	Your medication "Panadol" has expired. Please dispose of it properly.	unread	30	\N	{"type": "user_medication", "medicationId": 52, "medicationName": "Panadol"}	2025-12-13 00:16:55.862907	f
35	medication_expired	Medication Expired	Your medication "Profinal" has expired. Please dispose of it properly.	unread	30	\N	{"type": "user_medication", "medicationId": 54, "medicationName": "Profinal"}	2025-12-13 00:16:55.868384	f
36	medication_expired	Medication Expired	Your medication "Profinal" has expired. Please dispose of it properly.	unread	30	\N	{"type": "user_medication", "medicationId": 54, "medicationName": "Profinal"}	2025-12-13 00:16:55.86891	f
22	medication_expired	Medication Expired	Your medication "Flagyl" has expired. Please dispose of it properly.	unread	36	\N	{"type": "user_medication", "medicationId": 64, "medicationName": "Flagyl"}	2025-12-12 19:46:38.814574	t
21	medication_expired	Medication Expired	Your medication "Allergodil" has expired. Please dispose of it properly.	unread	36	\N	{"type": "user_medication", "medicationId": 61, "medicationName": "Allergodil"}	2025-12-12 19:44:51.323541	t
37	announcement	xxx	new announcement 	unread	2	\N	{"target": "all", "priority": "normal", "scheduled": true, "scheduleDate": "2025-12-13T22:49", "announcementType": "system_announcement"}	2025-12-13 22:48:47.034405	f
38	announcement	xxx	new announcement 	unread	3	\N	{"target": "all", "priority": "normal", "scheduled": true, "scheduleDate": "2025-12-13T22:49", "announcementType": "system_announcement"}	2025-12-13 22:48:47.034405	f
39	announcement	xxx	new announcement 	unread	4	\N	{"target": "all", "priority": "normal", "scheduled": true, "scheduleDate": "2025-12-13T22:49", "announcementType": "system_announcement"}	2025-12-13 22:48:47.034405	f
40	announcement	xxx	new announcement 	unread	12	\N	{"target": "all", "priority": "normal", "scheduled": true, "scheduleDate": "2025-12-13T22:49", "announcementType": "system_announcement"}	2025-12-13 22:48:47.034405	f
41	announcement	xxx	new announcement 	unread	10	\N	{"target": "all", "priority": "normal", "scheduled": true, "scheduleDate": "2025-12-13T22:49", "announcementType": "system_announcement"}	2025-12-13 22:48:47.034405	f
42	announcement	xxx	new announcement 	unread	11	\N	{"target": "all", "priority": "normal", "scheduled": true, "scheduleDate": "2025-12-13T22:49", "announcementType": "system_announcement"}	2025-12-13 22:48:47.034405	f
43	announcement	xxx	new announcement 	unread	18	\N	{"target": "all", "priority": "normal", "scheduled": true, "scheduleDate": "2025-12-13T22:49", "announcementType": "system_announcement"}	2025-12-13 22:48:47.034405	f
44	announcement	xxx	new announcement 	unread	5	\N	{"target": "all", "priority": "normal", "scheduled": true, "scheduleDate": "2025-12-13T22:49", "announcementType": "system_announcement"}	2025-12-13 22:48:47.034405	f
45	announcement	xxx	new announcement 	unread	36	\N	{"target": "all", "priority": "normal", "scheduled": true, "scheduleDate": "2025-12-13T22:49", "announcementType": "system_announcement"}	2025-12-13 22:48:47.034405	f
46	announcement	xxx	new announcement 	unread	37	\N	{"target": "all", "priority": "normal", "scheduled": true, "scheduleDate": "2025-12-13T22:49", "announcementType": "system_announcement"}	2025-12-13 22:48:47.034405	f
47	announcement	xxx	new announcement 	unread	30	\N	{"target": "all", "priority": "normal", "scheduled": true, "scheduleDate": "2025-12-13T22:49", "announcementType": "system_announcement"}	2025-12-13 22:48:47.034405	f
48	announcement	xxx	new announcement 	unread	32	\N	{"target": "all", "priority": "normal", "scheduled": true, "scheduleDate": "2025-12-13T22:49", "announcementType": "system_announcement"}	2025-12-13 22:48:47.034405	f
49	announcement	xxx	new announcement 	unread	28	\N	{"target": "all", "priority": "normal", "scheduled": true, "scheduleDate": "2025-12-13T22:49", "announcementType": "system_announcement"}	2025-12-13 22:48:47.034405	f
81	announcement	last update	updated oauth	unread	2	\N	{"target": "all", "priority": "normal", "announcementType": "system_announcement"}	2025-12-17 21:55:29.84245	f
82	announcement	last update	updated oauth	unread	4	\N	{"target": "all", "priority": "normal", "announcementType": "system_announcement"}	2025-12-17 21:55:29.84245	f
50	announcement	xxx	new announcement 	unread	29	\N	{"target": "all", "priority": "normal", "scheduled": true, "scheduleDate": "2025-12-13T22:49", "announcementType": "system_announcement"}	2025-12-13 22:48:47.034405	f
51	announcement	xxx	new announcement 	unread	\N	2	{"target": "all", "priority": "normal", "scheduled": true, "scheduleDate": "2025-12-13T22:49", "announcementType": "system_announcement"}	2025-12-13 22:48:47.034405	f
52	announcement	xxx	new announcement 	unread	\N	3	{"target": "all", "priority": "normal", "scheduled": true, "scheduleDate": "2025-12-13T22:49", "announcementType": "system_announcement"}	2025-12-13 22:48:47.034405	f
53	announcement	xxx	new announcement 	unread	\N	5	{"target": "all", "priority": "normal", "scheduled": true, "scheduleDate": "2025-12-13T22:49", "announcementType": "system_announcement"}	2025-12-13 22:48:47.034405	f
54	announcement	xxx	new announcement 	unread	\N	7	{"target": "all", "priority": "normal", "scheduled": true, "scheduleDate": "2025-12-13T22:49", "announcementType": "system_announcement"}	2025-12-13 22:48:47.034405	f
55	announcement	xxx	new announcement 	unread	\N	17	{"target": "all", "priority": "normal", "scheduled": true, "scheduleDate": "2025-12-13T22:49", "announcementType": "system_announcement"}	2025-12-13 22:48:47.034405	f
56	announcement	xxx	new announcement 	unread	\N	6	{"target": "all", "priority": "normal", "scheduled": true, "scheduleDate": "2025-12-13T22:49", "announcementType": "system_announcement"}	2025-12-13 22:48:47.034405	f
57	announcement	xxx	new announcement 	unread	\N	18	{"target": "all", "priority": "normal", "scheduled": true, "scheduleDate": "2025-12-13T22:49", "announcementType": "system_announcement"}	2025-12-13 22:48:47.034405	f
58	announcement	xxx	new announcement 	unread	\N	19	{"target": "all", "priority": "normal", "scheduled": true, "scheduleDate": "2025-12-13T22:49", "announcementType": "system_announcement"}	2025-12-13 22:48:47.034405	f
59	announcement	xxx	new announcement 	unread	\N	20	{"target": "all", "priority": "normal", "scheduled": true, "scheduleDate": "2025-12-13T22:49", "announcementType": "system_announcement"}	2025-12-13 22:48:47.034405	f
60	announcement	xxx	new announcement 	unread	\N	4	{"target": "all", "priority": "normal", "scheduled": true, "scheduleDate": "2025-12-13T22:49", "announcementType": "system_announcement"}	2025-12-13 22:48:47.034405	f
61	announcement	xxx	new announcement 	unread	\N	25	{"target": "all", "priority": "normal", "scheduled": true, "scheduleDate": "2025-12-13T22:49", "announcementType": "system_announcement"}	2025-12-13 22:48:47.034405	f
62	announcement	xxx	new announcement 	unread	\N	21	{"target": "all", "priority": "normal", "scheduled": true, "scheduleDate": "2025-12-13T22:49", "announcementType": "system_announcement"}	2025-12-13 22:48:47.034405	f
63	announcement	System update	we updated the system on xxxxxx	unread	2	\N	{"target": "users", "priority": "critical", "scheduled": true, "scheduleDate": "2025-12-13T22:55", "announcementType": "system_announcement"}	2025-12-13 22:53:01.168026	f
64	announcement	System update	we updated the system on xxxxxx	unread	3	\N	{"target": "users", "priority": "critical", "scheduled": true, "scheduleDate": "2025-12-13T22:55", "announcementType": "system_announcement"}	2025-12-13 22:53:01.168026	f
65	announcement	System update	we updated the system on xxxxxx	unread	4	\N	{"target": "users", "priority": "critical", "scheduled": true, "scheduleDate": "2025-12-13T22:55", "announcementType": "system_announcement"}	2025-12-13 22:53:01.168026	f
66	announcement	System update	we updated the system on xxxxxx	unread	36	\N	{"target": "users", "priority": "critical", "scheduled": true, "scheduleDate": "2025-12-13T22:55", "announcementType": "system_announcement"}	2025-12-13 22:53:01.168026	f
67	announcement	System update	we updated the system on xxxxxx	unread	32	\N	{"target": "users", "priority": "critical", "scheduled": true, "scheduleDate": "2025-12-13T22:55", "announcementType": "system_announcement"}	2025-12-13 22:53:01.168026	f
68	announcement	System update	we updated the system on xxxxxx	unread	12	\N	{"target": "users", "priority": "critical", "scheduled": true, "scheduleDate": "2025-12-13T22:55", "announcementType": "system_announcement"}	2025-12-13 22:53:01.168026	f
69	announcement	System update	we updated the system on xxxxxx	unread	10	\N	{"target": "users", "priority": "critical", "scheduled": true, "scheduleDate": "2025-12-13T22:55", "announcementType": "system_announcement"}	2025-12-13 22:53:01.168026	f
70	announcement	System update	we updated the system on xxxxxx	unread	11	\N	{"target": "users", "priority": "critical", "scheduled": true, "scheduleDate": "2025-12-13T22:55", "announcementType": "system_announcement"}	2025-12-13 22:53:01.168026	f
71	announcement	System update	we updated the system on xxxxxx	unread	18	\N	{"target": "users", "priority": "critical", "scheduled": true, "scheduleDate": "2025-12-13T22:55", "announcementType": "system_announcement"}	2025-12-13 22:53:01.168026	f
72	announcement	System update	we updated the system on xxxxxx	unread	5	\N	{"target": "users", "priority": "critical", "scheduled": true, "scheduleDate": "2025-12-13T22:55", "announcementType": "system_announcement"}	2025-12-13 22:53:01.168026	f
73	announcement	System update	we updated the system on xxxxxx	unread	37	\N	{"target": "users", "priority": "critical", "scheduled": true, "scheduleDate": "2025-12-13T22:55", "announcementType": "system_announcement"}	2025-12-13 22:53:01.168026	f
74	announcement	System update	we updated the system on xxxxxx	unread	30	\N	{"target": "users", "priority": "critical", "scheduled": true, "scheduleDate": "2025-12-13T22:55", "announcementType": "system_announcement"}	2025-12-13 22:53:01.168026	f
75	announcement	System update	we updated the system on xxxxxx	unread	28	\N	{"target": "users", "priority": "critical", "scheduled": true, "scheduleDate": "2025-12-13T22:55", "announcementType": "system_announcement"}	2025-12-13 22:53:01.168026	f
76	announcement	System update	we updated the system on xxxxxx	unread	29	\N	{"target": "users", "priority": "critical", "scheduled": true, "scheduleDate": "2025-12-13T22:55", "announcementType": "system_announcement"}	2025-12-13 22:53:01.168026	f
77	medication_expired	Medication Expired	Your medication "Allergodil" has expired. Please dispose of it properly.	unread	36	\N	{"type": "user_medication", "medicationId": 61, "medicationName": "Allergodil"}	2025-12-14 01:59:06.740329	f
78	medication_expired	Medication Expired	Your medication "Flagyl" has expired. Please dispose of it properly.	unread	36	\N	{"type": "user_medication", "medicationId": 64, "medicationName": "Flagyl"}	2025-12-14 01:59:06.783292	f
79	medication_expired	Medication Expired	Your medication "Allergodil" has expired. Please dispose of it properly.	unread	36	\N	{"type": "user_medication", "medicationId": 61, "medicationName": "Allergodil"}	2025-12-14 01:59:06.881431	f
19	medication_expired	Medication Expired	Your medication "Paracetamol" has expired. Please update its status.	unread	\N	21	{"type": "pharmacy_medication", "medicationId": 41, "medicationName": "Paracetamol"}	2025-12-11 04:39:16.452386	t
80	medication_expired	Medication Expired	Your medication "Marvil" has expired. Please dispose of it properly.	unread	36	\N	{"type": "user_medication", "medicationId": 70, "medicationName": "Marvil"}	2025-12-17 10:36:20.25582	f
83	announcement	last update	updated oauth	unread	12	\N	{"target": "all", "priority": "normal", "announcementType": "system_announcement"}	2025-12-17 21:55:29.84245	f
84	announcement	last update	updated oauth	unread	10	\N	{"target": "all", "priority": "normal", "announcementType": "system_announcement"}	2025-12-17 21:55:29.84245	f
85	announcement	last update	updated oauth	unread	11	\N	{"target": "all", "priority": "normal", "announcementType": "system_announcement"}	2025-12-17 21:55:29.84245	f
86	announcement	last update	updated oauth	unread	3	\N	{"target": "all", "priority": "normal", "announcementType": "system_announcement"}	2025-12-17 21:55:29.84245	f
87	announcement	last update	updated oauth	unread	36	\N	{"target": "all", "priority": "normal", "announcementType": "system_announcement"}	2025-12-17 21:55:29.84245	f
88	announcement	last update	updated oauth	unread	18	\N	{"target": "all", "priority": "normal", "announcementType": "system_announcement"}	2025-12-17 21:55:29.84245	f
89	announcement	last update	updated oauth	unread	5	\N	{"target": "all", "priority": "normal", "announcementType": "system_announcement"}	2025-12-17 21:55:29.84245	f
90	announcement	last update	updated oauth	unread	37	\N	{"target": "all", "priority": "normal", "announcementType": "system_announcement"}	2025-12-17 21:55:29.84245	f
91	announcement	last update	updated oauth	unread	45	\N	{"target": "all", "priority": "normal", "announcementType": "system_announcement"}	2025-12-17 21:55:29.84245	f
92	announcement	last update	updated oauth	unread	30	\N	{"target": "all", "priority": "normal", "announcementType": "system_announcement"}	2025-12-17 21:55:29.84245	f
93	announcement	last update	updated oauth	unread	32	\N	{"target": "all", "priority": "normal", "announcementType": "system_announcement"}	2025-12-17 21:55:29.84245	f
94	announcement	last update	updated oauth	unread	28	\N	{"target": "all", "priority": "normal", "announcementType": "system_announcement"}	2025-12-17 21:55:29.84245	f
95	announcement	last update	updated oauth	unread	29	\N	{"target": "all", "priority": "normal", "announcementType": "system_announcement"}	2025-12-17 21:55:29.84245	f
96	announcement	last update	updated oauth	unread	\N	2	{"target": "all", "priority": "normal", "announcementType": "system_announcement"}	2025-12-17 21:55:29.84245	f
97	announcement	last update	updated oauth	unread	\N	3	{"target": "all", "priority": "normal", "announcementType": "system_announcement"}	2025-12-17 21:55:29.84245	f
98	announcement	last update	updated oauth	unread	\N	5	{"target": "all", "priority": "normal", "announcementType": "system_announcement"}	2025-12-17 21:55:29.84245	f
99	announcement	last update	updated oauth	unread	\N	7	{"target": "all", "priority": "normal", "announcementType": "system_announcement"}	2025-12-17 21:55:29.84245	f
100	announcement	last update	updated oauth	unread	\N	17	{"target": "all", "priority": "normal", "announcementType": "system_announcement"}	2025-12-17 21:55:29.84245	f
101	announcement	last update	updated oauth	unread	\N	6	{"target": "all", "priority": "normal", "announcementType": "system_announcement"}	2025-12-17 21:55:29.84245	f
102	announcement	last update	updated oauth	unread	\N	18	{"target": "all", "priority": "normal", "announcementType": "system_announcement"}	2025-12-17 21:55:29.84245	f
103	announcement	last update	updated oauth	unread	\N	19	{"target": "all", "priority": "normal", "announcementType": "system_announcement"}	2025-12-17 21:55:29.84245	f
104	announcement	last update	updated oauth	unread	\N	20	{"target": "all", "priority": "normal", "announcementType": "system_announcement"}	2025-12-17 21:55:29.84245	f
105	announcement	last update	updated oauth	unread	\N	4	{"target": "all", "priority": "normal", "announcementType": "system_announcement"}	2025-12-17 21:55:29.84245	f
106	announcement	last update	updated oauth	unread	\N	25	{"target": "all", "priority": "normal", "announcementType": "system_announcement"}	2025-12-17 21:55:29.84245	f
107	announcement	last update	updated oauth	unread	\N	21	{"target": "all", "priority": "normal", "announcementType": "system_announcement"}	2025-12-17 21:55:29.84245	f
\.


--
-- TOC entry 4897 (class 0 OID 16555)
-- Dependencies: 224
-- Data for Name: pharmacies; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.pharmacies (id, name, email, password, latitude, longitude, "createdAt", phone, "resetOtpHash", "resetOtpExpiry", "refreshToken", "refreshTokenExpiry") FROM stdin;
2	HealthPharma	pharma@example.com	$2b$10$Eaeajixn7bPQ1t6jUJKfvuyjC8MLm9wf5uL7r0/gOMklNO4bAZVXO	33.8880000	35.5000000	2025-10-29 00:50:42.775933	+96120394745	\N	\N	\N	\N
3	nina pharm	ninapharm@gmail.com	$2b$10$ZccEvjkvnzPk/NvSzRZEwuksfC3LWYTYxEPwcvTPJ1U/Or7lTXDGO	33.7707330	35.5690190	2025-10-29 13:15:09.46846	710293844	\N	\N	\N	\N
5	pharma1	Pharma1@gmail.com	$2b$10$zHu0eyhmuO32bXKq93HWuuJW.3jFIPVe2a0a6Zx078SB1hd3hGpCi	33.2730000	35.1930000	2025-11-05 03:34:32.817404	702938475	\N	\N	\N	\N
7	LaraPharm	Laph@gmail.com	$2b$10$IMqcCxlCTOhIwe6lfVE.IO2HwJoJVSEwbkD3YaVJ.YKitQp2FSQ2K	33.4447330	35.6660190	2025-11-09 01:57:39.833788	71029384	\N	\N	\N	\N
17	Smart Pharma	smph@gmail.com	$2b$10$p4OKtm8WBIF9rlUuKyraTO.dlQL0qT1i5.21I0a0MOBgf03aGcMSe	33.9797330	35.8696190	2025-11-09 18:24:37.9042	70918230	\N	\N	\N	\N
6	Plus Pharm	pluspharm@gmail.com	$2b$10$lHaLtpZrprMZlpnwaXaJm.OtsuGihyVmrv2e734lhXhdDj/JBm9a.	34.2530000	35.6580000	2025-11-08 18:36:00.853197	76190380	\N	\N	\N	\N
18	Pharma1234	pharma1234@gmail.com	$2b$10$tgDk63lurUTILzrF7T3wxuQ8/UgFCyu8pXHdZmKI2Gkojf8Zg3uky	34.7765330	36.5636190	2025-11-11 00:34:13.814779	05562778	\N	\N	\N	\N
19	trial1pharm	trialph1@gmail.com	$2b$10$6yf4B4JVmIQWlp/qQj9nE.9h8ArteiDZJPFoDqnEPeUnMkK/ZcgVm	33.7900000	35.5600000	2025-11-11 14:35:58.197428	08765284	\N	\N	\N	\N
20	trial1pharm	trialph33@gmail.com	$2b$10$QaLgspvF8c9.ppdxZhYvdOjdPqHhm20UhtKLb/xm1lXKse7oLsaiK	33.7900000	35.5600000	2025-11-11 14:41:49.998964	0876528477	\N	\N	\N	\N
4	greatPharm	gp@gp.com	$2b$10$aVpsJFPd/f5vc.H.rFQex.6Yin.b8PDjHySqhgQB3GAf3o4YNWfZq	33.8050000	35.6120000	2025-10-30 00:31:09.008451	32435465	\N	\N	\N	\N
25	GreenPharmLife	GPL@gmail.com	$2b$10$bZfCOEKG/KBYSPReemX0cuYnG74DP389AYhytebLkC3sa580IHxEC	34.8938030	33.5018000	2025-12-13 02:09:07.047131	05431896	\N	\N	\N	\N
21	123ph	123ph@gmail.com	$2b$10$yYgqTw.zo/Fyq9c13ZuMze2SJvVn47LaZTKUKyR65jDi.JKleW7Du	31.8700000	36.5500000	2025-11-26 18:59:24.497276	71928370	\N	\N	\N	\N
\.


--
-- TOC entry 4895 (class 0 OID 16543)
-- Dependencies: 222
-- Data for Name: pharmacy_medications; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.pharmacy_medications (id, name, type, dose, "expiryDate", quantity, "createdAt", "pharmacyId", status) FROM stdin;
2	Aspicot	pills	10mg	2025-11-30	2	2025-11-06 00:11:35.508304	5	available
5	Advil	pills	500mg	2026-01-31	1	2025-11-06 15:34:39.725628	4	available
8	Motrin	pills	500mg	2025-12-26	1	2025-11-08 01:43:51.811087	5	available
13	Ibuprofen	pills	200mg	2026-02-19	1	2025-11-08 13:12:42.578813	4	available
17	Relief	gel	500mg	2026-05-08	2	2025-11-09 00:03:39.192053	6	available
15	panadol	pills	500mg	2025-11-08	1	2025-11-09 00:01:57.737977	6	expired
18	Arius	Tablet	20mg	2026-10-05	2	2025-11-09 06:11:24.132101	6	available
20	Oradus	Tablet	20mg	2026-01-22	1	2025-11-09 08:26:08.86842	6	dispensed
24	Ibuprofin	Tablet	500mg	2026-01-22	1	2025-11-09 21:11:12.118116	6	dispensed
28	Eurofer	Capsule	1000iud	2026-03-18	1	2025-11-09 22:25:38.738238	6	available
29	Zyrtec	Tablet	10mg	2026-06-24	1	2025-11-09 22:25:39.760062	6	available
30	Panadol	Liquid	500mg	2026-04-01	1	2025-11-09 22:30:37.563802	6	available
31	Sagifor	Tablet	100mg	2026-03-17	2	2025-11-11 00:38:32.895791	18	dispensed
32	Exonar	Capsule	40mg	2026-10-12	1	2025-11-11 14:14:28.554998	18	available
16	Ibuprofen	pills	200mg	2025-11-22	1	2025-11-09 00:02:47.056426	6	expired
26	Concord	Tablet	5mg	2025-11-28	1	2025-11-09 22:16:25.885565	6	expired
4	Orsalac	liquid	50mg	2025-11-26	6	2025-11-06 00:29:30.829249	4	expired
21	Ginkomax	Capsule	100mg	2025-11-14	1	2025-11-09 09:19:31.095471	5	expired
34	Aspirin	Tablet	10mg	2026-12-17	1	2025-12-06 01:46:44.345272	4	available
35	Physiomer	Other	no dose	2025-12-07	2	2025-12-06 01:47:43.90865	4	expired
36	Amoxicillin	injection	50mg	2026-03-12	1	2025-12-09 00:18:56.007203	4	available
37	Ibuprofen	pills	200mg	2026-02-19	1	2025-12-09 00:18:57.305362	4	dispensed
38	preterex	Tablet	5mg	2026-04-04	1	2025-12-09 01:06:45.846173	21	available
39	Medistan	Liquid	10mg	2026-06-12	1	2025-12-09 01:58:20.165072	21	available
41	Paracetamol	Tablet	500mg	2025-12-10	1	2025-12-11 04:39:16.444394	21	expired
42	Muscerol extra	Tablet	500mg	2026-03-24	1	2025-12-12 22:07:38.660359	21	available
46	Panadol	Tablet	500mg	2026-03-05	1	2025-12-13 02:46:30.344171	21	available
44	Strepsils	Tablet	N/A	2026-02-17	1	2025-12-13 02:00:04.69928	21	dispensed
43	Omega3	Capsule	200mg	2026-02-13	1	2025-12-13 01:54:54.560935	21	dispensed
49	Tums	Other	N/A	2026-09-17	1	2025-12-16 21:49:21.536888	21	available
50	Marvil	Tablet	70mg	2026-04-22	1	2025-12-17 12:15:49.581347	21	available
51	MagneB6	Tablet	100mg	2026-03-31	1	2025-12-17 13:12:45.581974	21	available
\.


--
-- TOC entry 4903 (class 0 OID 24819)
-- Dependencies: 230
-- Data for Name: system_configs; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.system_configs (id, "allowNewRegistrations", "allowDonations", "createdAt", "updatedAt") FROM stdin;
1	t	t	2025-12-14 22:58:51.634337	2025-12-17 16:34:43.66891
\.


--
-- TOC entry 4891 (class 0 OID 16516)
-- Dependencies: 218
-- Data for Name: user_medications; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.user_medications (id, name, type, dose, "expiryDate", quantity, "createdAt", "userId", status) FROM stdin;
5	Oradus	pills	50mg	2027-10-12	1	2025-11-02 04:07:56.124054	2	active
4	panadol	pills	500mg	2025-12-24	1	2025-11-02 04:07:06.274717	2	available_for_donation
8	Apisal	inhaler	500mg	2027-10-19	1	2025-11-04 16:09:59.031551	2	active
66	Omega3	Capsule	200mg	2026-02-13	1	2025-12-13 01:49:54.651787	36	donated
37	Normix	Tablet	200mg	2026-06-18	1	2025-11-09 19:27:16.298457	12	active
16	VitaminD	liquid	10000iud	2025-12-18	3	2025-11-07 03:31:24.951647	5	available_for_donation
13	Panadol Cold and Flu	pills	500mg	2026-01-16	2	2025-11-05 02:01:28.113941	10	active
17	Profinal	pills	500mg	2026-08-18	2	2025-11-07 03:59:39.74159	10	active
25	Atacand	pills	8mg	2026-05-08	1	2025-11-08 22:24:01.317336	11	active
67	Strepsils	Tablet	N/A	2026-02-17	1	2025-12-13 01:59:03.412996	36	donated
29	Smectalia	Other	10mg	2026-02-20	1	2025-11-09 05:30:13.483278	2	active
38	Panadol	Liquid	500mg	2026-04-01	1	2025-11-09 19:28:16.405308	12	donated
39	Eurofer	Capsule	1000iud	2026-03-18	1	2025-11-09 19:33:35.938758	12	donated
31	Arius	Tablet	20mg	2026-10-05	2	2025-11-09 06:07:59.119028	11	donated
40	Zyrtec	Tablet	10mg	2026-06-24	1	2025-11-09 22:11:23.290625	12	donated
33	Muserol extra	Tablet	500mg	2028-01-01	1	2025-11-09 08:48:19.899835	10	active
46	Motilium	Tablet	10mg	2027-02-16	1	2025-11-11 00:27:30.949689	28	active
22	Ibuprofen	pills	200mg	2026-02-19	1	2025-11-08 13:09:40.872298	5	donated
68	Panadol	Tablet	500mg	2026-03-05	1	2025-12-13 02:42:50.216117	36	donated
18	Motrin	pills	500mg	2025-12-26	1	2025-11-08 01:42:19.149904	10	donated
44	Sagifor	Tablet	100mg	2026-03-17	2	2025-11-11 00:26:02.120661	28	donated
20	Ibuprofen	pills	200mg	2026-06-23	1	2025-11-08 03:23:34.736198	10	active
19	Amoxicillin	injection	50mg	2026-03-12	1	2025-11-08 01:46:00.163307	5	active
35	Omega 3	Capsule	50mg	2029-02-13	1	2025-11-09 09:02:08.647288	11	active
69	Tums	Other	N/A	2026-09-17	1	2025-12-16 21:44:42.887803	36	donated
47	Panadol	Tablet	500mg	2026-02-16	1	2025-11-11 00:28:04.285235	28	available_for_donation
45	Prospan	Liquid	20mg	2026-08-19	1	2025-11-11 00:26:35.711449	28	active
50	Exonar	Capsule	40mg	2026-10-12	1	2025-11-11 08:15:36.178104	28	donated
36	Concord	Tablet	5mg	2026-01-29	1	2025-11-09 19:16:46.943816	12	active
56	Medistan	Liquid	10mg	2026-06-12	1	2025-12-09 00:58:37.151649	30	donated
57	Strepsils	Tablet	10mg	2026-04-17	1	2025-12-11 04:16:53.740165	30	active
62	Dactrin	Cream	20mg	2026-01-02	1	2025-12-12 19:45:25.02313	36	active
63	Normix	Tablet	200mg	2026-07-08	1	2025-12-12 19:45:45.891622	36	active
65	Muscerol extra	Tablet	500mg	2026-03-24	1	2025-12-12 21:49:19.09007	36	donated
64	Flagyl	Tablet	250mg	2025-12-11	1	2025-12-12 19:46:38.796852	36	expired
61	Allergodil	Inhaler	n/a	2025-12-13	1	2025-12-12 19:44:51.291882	36	expired
60	Physiomer	Other	N/A	2025-12-10	1	2025-12-11 15:20:10.130191	30	expired
54	Profinal	Tablet	500mg	2025-12-08	1	2025-12-07 00:45:52.088622	30	expired
49	Heperona	Tablet	25mg	2025-12-08	1	2025-11-11 08:14:52.152421	28	expired
48	Advil	Capsule	500mg	2025-11-28	1	2025-11-11 08:13:14.425036	12	expired
43	Preterax	Tablet	10mg	2025-11-14	1	2025-11-11 00:25:27.499212	28	expired
42	Ginkomax	Capsule	100mg	2025-11-10	1	2025-11-09 22:14:17.442845	12	expired
34	Vitamin D 	Liquid	10000iud	2025-11-11	1	2025-11-09 08:51:19.021864	11	expired
27	Invanz	injection	1g	2025-11-08	1	2025-11-08 22:28:14.596699	11	expired
26	Liponorm	pills	10mg	2025-11-22	1	2025-11-08 22:26:34.316306	11	expired
23	Glucofage	pills	30mg	2025-11-12	1	2025-11-08 18:09:41.591603	10	expired
14	Rinisona	liquid	400mg	2025-11-06	1	2025-11-05 13:18:25.380715	5	expired
6	Aspirin	pills	50mg	2025-11-11	13	2025-11-02 04:08:42.288707	2	expired
\.


--
-- TOC entry 4893 (class 0 OID 16528)
-- Dependencies: 220
-- Data for Name: users; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.users (id, "fullName", email, password, role, phone, "dateOfBirth", "createdAt", "resetOtpHash", "resetOtpExpiry", "refreshToken", "refreshTokenExpiry", "faceDescriptor", "faceRecognitionEnabled", "faceEnrollmentDate", "faceLoginAttempts", "faceLockoutUntil") FROM stdin;
2	Alice Smith	alice@example.com	$2b$10$0xQmnbuNk6/yxRQol6Myo.0afmskut9nnv6Kse5EeGmnU6g5yGvg2	user	+123456789	\N	2025-10-29 00:35:43.077526	\N	\N	\N	\N	\N	f	\N	0	\N
4	John Doe	john@example.com	$2b$10$UpTDiF0r7nlwbpJ5/3ZtTuEg/RxPyf0g5h1uKwq4fw4izCQvnWXf.	user	+1234567890	\N	2025-10-29 01:03:21.165203	\N	\N	\N	\N	\N	f	\N	0	\N
12	Serena xxx	ser12@gmail.com	$2b$10$ETJTFzhzNQTzEWH1lIpCl.i6N/I3IUICueZfbxN6ZJiZ8jvcWlmqK	user	70980263	1990-07-03	2025-11-09 01:55:13.819126	\N	\N	\N	\N	\N	f	\N	0	\N
10	alexaa	alexaa@alexaa.com	$2b$10$wgqjPLVdaVhl3mzvfzrSx.v4rF4M0qgFX/mggEkyDh1nIrZi9QTt6	user	019248738	1953-11-01	2025-11-05 00:39:08.597687	\N	\N	\N	\N	\N	f	\N	0	\N
11	leya grace	leya.grace@gmail.com	$2b$10$/W6ZGeZ7aoWdOB0gCbS4KOtpQ41.nzG6E1AVsz0nTXHgjkB7hixSC	user	762938465	2001-07-17	2025-11-08 18:31:40.995337	\N	\N	\N	\N	\N	f	\N	0	\N
3	Rana updated	ranaupdated@examples.com	$2b$10$d3XFlr4eBgSOv2ahOsD8S.SOg/ce8JOQpdX8IXJT//P2MCVna/IQi	user	+96170011000	1995-01-01	2025-10-29 00:51:11.869807	\N	\N	\N	\N	\N	f	\N	0	\N
36	forgotpass test	ranoush1218@gmail.com	$2b$10$NY3lOPUJ4TfSRLBylNV1duY9suAu4sL/.4Sx2VEh2sDzGOQN3kfSS	user	753146742	2009-12-08	2025-12-06 04:20:28.517707	\N	\N	\N	\N	\N	f	\N	0	\N
18	Liam Walker	liam.walker@gmail.com	$2b$10$VFWnerbHOEu1fRJ7NOrIhuwjGMtqIs3NYgQwCubWbYaqTg5oqVCdS	user	+96173645272	2025-11-02	2025-11-09 16:56:04.87737	\N	\N	\N	\N	\N	f	\N	0	\N
5	Alice Hawthorne	AliceH@gmail.com	$2b$10$l15AK.PDsW6/lquuI4ppGuWrgGDk431ndnQSZwmvGKSfZFUMtMeE2	user	9182736353	2000-06-14	2025-10-29 13:13:32.231762	\N	\N	$2b$10$DoJpDVlO63HrmyQjuPd1Yet17iPjFAFLaZjFVOuEsbwzhE1IHwfZK	2025-12-16 00:18:10.993+02	\N	f	\N	0	\N
37	admin 2 test	admin@pillconnect.com	$2b$10$QECLwNlIKsoHcHEYWsY5C.qkY1H6L2EmYGKF1GAA0jmIdJN784ecS	admin	+961462976408	2005-12-21	2025-12-06 20:04:34.941792	\N	\N	\N	\N	\N	f	\N	0	\N
45	FaceRecognition tester	frtest@frtest.com	$2b$10$g1HGLuvrdP8ZEocjlJ6QreihqlyY5IPKm0TfOI4fsdpsGQ4KIKyyq	user	78625892	1985-12-16	2025-12-17 01:44:30.582566	\N	\N	\N	\N	[-0.09028452634811401,0.15720240771770477,0.022166980430483818,-0.11417276412248611,-0.10789594799280167,-0.005528210662305355,-0.0013106765691190958,-0.10547640174627304,0.2686139941215515,-0.11927412450313568,0.2114335149526596,-0.07199332863092422,-0.27471277117729187,0.013282638974487782,-0.015796348452568054,0.1436254233121872,-0.1942690908908844,-0.1346249282360077,-0.09788789600133896,-0.07145801931619644,0.033775292336940765,0.07794320583343506,0.03191402554512024,0.15612685680389404,-0.1310381144285202,-0.3166722059249878,-0.03674958273768425,-0.11552450060844421,0.07170420140028,-0.08523239195346832,0.016605263575911522,0.09569857269525528,-0.173661008477211,-0.03009958565235138,0.0678907111287117,0.1148548424243927,-0.06670371443033218,-0.05009075999259949,0.2885098159313202,0.021446650847792625,-0.22437968850135803,-0.059508610516786575,0.006252455059438944,0.21663694083690643,0.1349591761827469,0.04304920509457588,0.02638358436524868,-0.15269650518894196,0.11646999418735504,-0.2211768925189972,0.045684847980737686,0.24214960634708405,0.08766908198595047,0.06994997709989548,0.0765196904540062,-0.193118155002594,0.045232780277729034,0.0863218754529953,-0.2071361243724823,-0.04372446984052658,0.07700362056493759,-0.12102222442626953,-0.01771724782884121,-0.024975139647722244,0.22104774415493011,0.033346276730298996,-0.11223158240318298,-0.09656606614589691,0.15809714794158936,-0.18387626111507416,-0.05539604648947716,0.14308245480060577,-0.05111665278673172,-0.164643332362175,-0.23864781856536865,-0.003135405480861664,0.4122631251811981,0.1404053419828415,-0.15527285635471344,0.08430849760770798,-0.08253344893455505,-0.07725995779037476,0.04297929257154465,0.13091638684272766,-0.13092000782489777,0.018582778051495552,-0.04323367774486542,0.029109876602888107,0.14354588091373444,-0.021902285516262054,0.04007462412118912,0.25075551867485046,0.03644851967692375,0.026993168517947197,0.05516606569290161,0.016378771513700485,-0.11599433422088623,-0.041198860853910446,-0.04940708726644516,-0.018612651154398918,0.03591269627213478,-0.03722410276532173,-0.003879983676597476,0.05077727511525154,-0.28174644708633423,0.15525473654270172,-0.02754567563533783,-0.10808075219392776,-0.017366578802466393,-0.01627521961927414,-0.05784423276782036,-0.07023372501134872,0.18868979811668396,-0.33008480072021484,0.13008393347263336,0.13534849882125854,-0.05429859459400177,0.21470648050308228,0.061947304755449295,0.11467719078063965,-0.0017125504091382027,-0.07464722543954849,-0.12513872981071472,-0.09643574059009552,0.1264011412858963,-0.030844666063785553,0.06998992711305618,-0.03343336656689644]	t	2025-12-17 02:11:55.834+02	0	\N
30	roy	roy@outlook.com	$2b$10$q6xz78MUnJRV57Jvs0z3geWgSjCrlQWCPHHwBF6RVBFKJIQEXRrCS	user	82917367	2004-11-08	2025-11-26 19:02:22.265261	\N	\N	\N	\N	\N	f	\N	0	\N
28	Liam James	liam.james@gmail.com	$2b$10$3Ij3CE3Veh4pMecPopiFUei08BhlGl3zTJCMPl4W3mKcDHN8Lqwbm	user	+96178927746	2005-09-14	2025-11-11 00:22:28.828006	\N	\N	\N	\N	\N	f	\N	0	\N
29	trial1user	trial1@gmail.com	$2b$10$ZveeFlX1M16r/.zBV78ucuL3hfmth4CoueNYzW0QA6h4ORWV9PhfW	user	78273610	2025-10-31	2025-11-11 14:34:36.728732	\N	\N	\N	\N	\N	f	\N	0	\N
32	PillConnect Admin	pillconnect88@gmail.com	$2b$10$6If9hcQlkRFaVn/Zf1prQuBuBP9ZT6vLUQy9vtnUy1OnRh/phBnKi	admin	+96170367914	2005-12-18	2025-11-29 19:16:16.976831	\N	\N	$2b$10$a25P0mvskV/Jk9mGMYEOOeMVh5izcW8mV6GSHzAodtkVH/Kq8FIwW	2025-12-24 21:56:02.56+02	\N	f	\N	0	\N
\.


--
-- TOC entry 4916 (class 0 OID 0)
-- Dependencies: 225
-- Name: donation_requests_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.donation_requests_id_seq', 45, true);


--
-- TOC entry 4917 (class 0 OID 0)
-- Dependencies: 227
-- Name: notifications_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.notifications_id_seq', 107, true);


--
-- TOC entry 4918 (class 0 OID 0)
-- Dependencies: 223
-- Name: pharmacies_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.pharmacies_id_seq', 28, true);


--
-- TOC entry 4919 (class 0 OID 0)
-- Dependencies: 221
-- Name: pharmacy_medications_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.pharmacy_medications_id_seq', 51, true);


--
-- TOC entry 4920 (class 0 OID 0)
-- Dependencies: 229
-- Name: system_configs_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.system_configs_id_seq', 1, true);


--
-- TOC entry 4921 (class 0 OID 0)
-- Dependencies: 217
-- Name: user_medications_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.user_medications_id_seq', 71, true);


--
-- TOC entry 4922 (class 0 OID 0)
-- Dependencies: 219
-- Name: users_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.users_id_seq', 51, true);


--
-- TOC entry 4725 (class 2606 OID 16553)
-- Name: pharmacy_medications PK_13a9110ad78677cd1bf0fde5671; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.pharmacy_medications
    ADD CONSTRAINT "PK_13a9110ad78677cd1bf0fde5671" PRIMARY KEY (id);


--
-- TOC entry 4737 (class 2606 OID 24831)
-- Name: system_configs PK_29ac548e654c799fd885e1b9b71; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.system_configs
    ADD CONSTRAINT "PK_29ac548e654c799fd885e1b9b71" PRIMARY KEY (id);


--
-- TOC entry 4735 (class 2606 OID 24791)
-- Name: notifications PK_6a72c3c0f683f6462415e653c3a; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.notifications
    ADD CONSTRAINT "PK_6a72c3c0f683f6462415e653c3a" PRIMARY KEY (id);


--
-- TOC entry 4727 (class 2606 OID 16563)
-- Name: pharmacies PK_887410330080d3beb73850ebc8f; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.pharmacies
    ADD CONSTRAINT "PK_887410330080d3beb73850ebc8f" PRIMARY KEY (id);


--
-- TOC entry 4719 (class 2606 OID 16537)
-- Name: users PK_a3ffb1c0c8416b9fc6f907b7433; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.users
    ADD CONSTRAINT "PK_a3ffb1c0c8416b9fc6f907b7433" PRIMARY KEY (id);


--
-- TOC entry 4733 (class 2606 OID 16620)
-- Name: donation_requests PK_d4f1026169682c637bbb531dc0c; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.donation_requests
    ADD CONSTRAINT "PK_d4f1026169682c637bbb531dc0c" PRIMARY KEY (id);


--
-- TOC entry 4717 (class 2606 OID 16526)
-- Name: user_medications PK_f08d2cae34cee947df5977de44b; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.user_medications
    ADD CONSTRAINT "PK_f08d2cae34cee947df5977de44b" PRIMARY KEY (id);


--
-- TOC entry 4729 (class 2606 OID 16686)
-- Name: pharmacies UQ_14d8ccf9844245c973fa8adba58; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.pharmacies
    ADD CONSTRAINT "UQ_14d8ccf9844245c973fa8adba58" UNIQUE (phone);


--
-- TOC entry 4721 (class 2606 OID 16539)
-- Name: users UQ_97672ac88f789774dd47f7c8be3; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.users
    ADD CONSTRAINT "UQ_97672ac88f789774dd47f7c8be3" UNIQUE (email);


--
-- TOC entry 4723 (class 2606 OID 16541)
-- Name: users UQ_a000cca60bcf04454e727699490; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.users
    ADD CONSTRAINT "UQ_a000cca60bcf04454e727699490" UNIQUE (phone);


--
-- TOC entry 4731 (class 2606 OID 16565)
-- Name: pharmacies UQ_a1ec01959a56ffdd3a4ee5a6cd6; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.pharmacies
    ADD CONSTRAINT "UQ_a1ec01959a56ffdd3a4ee5a6cd6" UNIQUE (email);


--
-- TOC entry 4740 (class 2606 OID 16626)
-- Name: donation_requests FK_2da353d42fadfffcdd6d34e60fe; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.donation_requests
    ADD CONSTRAINT "FK_2da353d42fadfffcdd6d34e60fe" FOREIGN KEY (pharmacy_id) REFERENCES public.pharmacies(id) ON DELETE CASCADE;


--
-- TOC entry 4743 (class 2606 OID 24792)
-- Name: notifications FK_9a8a82462cab47c73d25f49261f; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.notifications
    ADD CONSTRAINT "FK_9a8a82462cab47c73d25f49261f" FOREIGN KEY (user_id) REFERENCES public.users(id);


--
-- TOC entry 4739 (class 2606 OID 16571)
-- Name: pharmacy_medications FK_9cbc4f8eaf4177d0585c64396bd; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.pharmacy_medications
    ADD CONSTRAINT "FK_9cbc4f8eaf4177d0585c64396bd" FOREIGN KEY ("pharmacyId") REFERENCES public.pharmacies(id) ON DELETE CASCADE;


--
-- TOC entry 4741 (class 2606 OID 16621)
-- Name: donation_requests FK_a0370e3e5e1d2e9a8480b76cd0a; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.donation_requests
    ADD CONSTRAINT "FK_a0370e3e5e1d2e9a8480b76cd0a" FOREIGN KEY (user_id) REFERENCES public.users(id) ON DELETE CASCADE;


--
-- TOC entry 4738 (class 2606 OID 16566)
-- Name: user_medications FK_bda0906d23c5a4f10cbed231a0b; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.user_medications
    ADD CONSTRAINT "FK_bda0906d23c5a4f10cbed231a0b" FOREIGN KEY ("userId") REFERENCES public.users(id) ON DELETE CASCADE;


--
-- TOC entry 4744 (class 2606 OID 24797)
-- Name: notifications FK_e413065b03025c0c4bd36607729; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.notifications
    ADD CONSTRAINT "FK_e413065b03025c0c4bd36607729" FOREIGN KEY (pharmacy_id) REFERENCES public.pharmacies(id);


--
-- TOC entry 4742 (class 2606 OID 16631)
-- Name: donation_requests FK_eb11954630b0818e782aa1bddb8; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.donation_requests
    ADD CONSTRAINT "FK_eb11954630b0818e782aa1bddb8" FOREIGN KEY (usermed_id) REFERENCES public.user_medications(id) ON DELETE CASCADE;


-- Completed on 2025-12-17 22:09:06

--
-- PostgreSQL database dump complete
--

\unrestrict 6yX1fHyekBKPj4cEuwa2NAie8JXgbXNdjjXkaWIwcBmVls7WJUZCslPxsyBomW8

