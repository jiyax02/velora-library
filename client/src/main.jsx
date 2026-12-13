
// import React,{useEffect,useMemo,useState} from "react";
// import{createRoot}from"react-dom/client";
// import axios from"axios";
// import{BookOpen,LayoutDashboard,Users,Disc3,ArrowLeftRight,LogOut,Plus,Search,Trash2,RotateCcw,Library,AlertCircle,Globe,ExternalLink,FileText,Settings,Clock,Wallet,CheckCircle2,Menu,X,Sparkles,ShieldCheck}from"lucide-react";
// import{BarChart,Bar,XAxis,YAxis,Tooltip,ResponsiveContainer,CartesianGrid}from"recharts";
// import"./style.css";

// const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000/api";

// const api = axios.create({
//   baseURL: API_URL
// });

// api.interceptors.request.use(c => {
//   const t = localStorage.getItem("velora_token");
//   if (t) c.headers.Authorization = `Bearer ${t}`;
//   return c;
// });

// api.interceptors.request.use(c=>{
//  const t=localStorage.getItem("velora_token");
//  if(t)c.headers.Authorization=`Bearer ${t}`;
//  return c;
// });

// const money=n=>`Rs. ${Number(n||0).toLocaleString("en-PK")}`;
// const date=d=>d?new Date(d).toLocaleDateString():"—";
// const imageFallback="https://images.unsplash.com/photo-1507842217343-583bb7270b66?w=900&q=80";

// function App(){
//  const [user,setUser]=useState(()=>{
//   try{return JSON.parse(localStorage.getItem("velora_user"))}
//   catch{return null}
//  });

//  const [authMode,setAuthMode]=useState("login");
//  const [portal,setPortal]=useState("member");

//  const [auth,setAuth]=useState({
//   name:"",
//   email:"",
//   password:"",
//   phone:"",
//   staffCode:""
//  });

//  const [page,setPage]=useState("Dashboard");
//  const [busy,setBusy]=useState(false);
//  const [error,setError]=useState("");
//  const [toast,setToast]=useState("");

//  const [books,setBooks]=useState([]);
//  const [dvds,setDvds]=useState([]);
//  const [members,setMembers]=useState([]);
//  const [loans,setLoans]=useState([]);
//  const [payments,setPayments]=useState([]);
//  const [stats,setStats]=useState({});

//  const [query,setQuery]=useState("");
//  const [results,setResults]=useState([]);
//  const [searching,setSearching]=useState(false);
//  const [searchAttempted,setSearchAttempted]=useState(false);

//  const [popularResults,setPopularResults]=useState([]);
//  const [popularLoading,setPopularLoading]=useState(false);

//  const [modal,setModal]=useState("");
//  const [edit,setEdit]=useState(null);

//  const [form,setForm]=useState({
//   title:"",
//   author:"",
//   director:"",
//   isbn:"",
//   category:"",
//   description:"",
//   image:"",
//   totalCopies:1
//  });

//  const [issue,setIssue]=useState({
//   memberId:"",
//   itemType:"Book",
//   itemId:"",
//   dueDate:""
//  });

//  const [paymentForm,setPaymentForm]=useState({
//   loanId:"",
//   method:"Easypaisa",
//   walletAccount:"",
//   demoPin:""
//  });

//  const [paymentReceipt,setPaymentReceipt]=useState(null);
//  const [mobileOpen,setMobileOpen]=useState(false);

//  const staff=["Admin","Staff"].includes(user?.role);
//  const member=user?.role==="Member";

//  const notify=m=>{
//   setToast(m);
//   setTimeout(()=>setToast(""),3000);
//  };

//  const fail=e=>{
//   setError(e.response?.data?.message||e.message||"Something went wrong.");
//  };

//  const clearData=()=>{
//   setBooks([]);
//   setDvds([]);
//   setMembers([]);
//   setLoans([]);
//   setPayments([]);
//   setStats({});
//  };

//  const load=async()=>{
//   if(!user)return;

//   try{
//    const [b,d,l,s]=await Promise.all([
//     api.get("/books"),
//     api.get("/dvds"),
//     api.get("/loans"),
//     api.get("/dashboard")
//    ]);

//    setBooks(Array.isArray(b.data)?b.data:[]);
//    setDvds(Array.isArray(d.data)?d.data:[]);
//    setLoans(Array.isArray(l.data)?l.data:[]);
//    setStats(s.data||{});

//    if(["Admin","Staff"].includes(user.role)){
//     const [m,p]=await Promise.all([
//      api.get("/users"),
//      api.get("/payments")
//     ]);

//     setMembers(Array.isArray(m.data)?m.data:[]);
//     setPayments(Array.isArray(p.data)?p.data:[]);
//    }else{
//     setMembers([]);
//     const p=await api.get("/payments");
//     setPayments(Array.isArray(p.data)?p.data:[]);
//    }
//   }catch(e){
//    fail(e);
//   }
//  };

//  useEffect(()=>{
//   if(user)load();
//   else clearData();
//  },[user]);

//  useEffect(()=>{
//   if(!user)return;

//   if(!["Books","DVDs"].includes(page)||query.trim().length<2){
//    setResults([]);
//    setSearchAttempted(false);
//    setSearching(false);
//    return;
//   }

//   let cancelled=false;

//   const timer=setTimeout(async()=>{
//    setSearching(true);
//    setSearchAttempted(true);

//    try{
//     const endpoint=page==="Books"?"google-books":"dvds";

//     const response=await api.get(`/search/${endpoint}`,{
//      params:{q:query.trim()}
//     });

//     if(!cancelled)setResults(response.data||[]);
//    }catch(err){
//     if(!cancelled){
//      setResults([]);
//      setError(err.response?.data?.message||"Online search could not be completed.");
//     }
//    }finally{
//     if(!cancelled)setSearching(false);
//    }
//   },450);

//   return()=>{
//    cancelled=true;
//    clearTimeout(timer);
//   };
//  },[query,page,user]);

//  const logout=()=>{
//   localStorage.removeItem("velora_token");
//   localStorage.removeItem("velora_user");

//   setUser(null);
//   setPage("Dashboard");
//   setQuery("");
//   setResults([]);
//   setError("");
//   setPaymentReceipt(null);

//   clearData();
//  };

//  useEffect(()=>{
//   if(!user)return;

//   api.get("/auth/me")
//    .then(r=>{
//     setUser(r.data.user);
//     localStorage.setItem("velora_user",JSON.stringify(r.data.user));
//    })
//    .catch(()=>logout());
//  },[]);

//  const submitAuth=async e=>{
//   e.preventDefault();

//   setBusy(true);
//   setError("");

//   try{
//    let r;

//    if(authMode==="login"){
//     r=await api.post("/auth/login",{
//      email:auth.email,
//      password:auth.password,
//      portal
//     });
//    }else if(portal==="admin"){
//     r=await api.post("/auth/register-staff",{
//      name:auth.name,
//      email:auth.email,
//      password:auth.password,
//      staffCode:auth.staffCode
//     });
//    }else{
//     r=await api.post("/auth/register",{
//      name:auth.name,
//      email:auth.email,
//      password:auth.password,
//      phone:auth.phone
//     });
//    }

//    localStorage.setItem("velora_token",r.data.token);
//    localStorage.setItem("velora_user",JSON.stringify(r.data.user));

//    clearData();
//    setUser(r.data.user);
//    setPage("Dashboard");
//    setQuery("");
//    setResults([]);

//    setAuth({
//     name:"",
//     email:"",
//     password:"",
//     phone:"",
//     staffCode:""
//    });

//    notify("Welcome to Velora Library.");
//   }catch(e){
//    fail(e);
//   }finally{
//    setBusy(false);
//   }
//  };

//  const openAdd=type=>{
//   setEdit(null);

//   setForm({
//    title:"",
//    author:"",
//    director:"",
//    isbn:"",
//    category:"",
//    description:"",
//    image:"",
//    totalCopies:1
//   });

//   setModal(type);
//  };

//  const saveItem=async e=>{
//   e.preventDefault();

//   setBusy(true);
//   setError("");

//   try{
//    const path=modal==="Book"?"books":"dvds";

//    if(edit){
//     await api.put(`/${path}/${edit._id}`,form);
//    }else{
//     await api.post(`/${path}`,form);
//    }

//    setModal("");
//    setEdit(null);

//    await load();
//    notify(`${modal} saved successfully.`);
//   }catch(e){
//    fail(e);
//   }finally{
//    setBusy(false);
//   }
//  };

//  const editItem=(item,type)=>{
//   setEdit(item);
//   setForm({...item});
//   setModal(type);
//  };

//  const removeItem=async(item,type)=>{
//   if(!confirm(`Delete "${item.title}"?`))return;

//   try{
//    await api.delete(`/${type==="Book"?"books":"dvds"}/${item._id}`);
//    await load();
//    notify("Item deleted.");
//   }catch(e){
//    fail(e);
//   }
//  };

//  const searchExternal=async e=>{
//   e?.preventDefault();

//   if(query.trim().length<2)return;

//   setSearching(true);
//   setSearchAttempted(true);
//   setError("");

//   try{
//    const r=await api.get(
//     `/search/${page==="Books"?"google-books":"dvds"}`,
//     {params:{q:query.trim()}}
//    );

//    setResults(r.data||[]);
//   }catch(e){
//    setResults([]);
//    fail(e);
//   }finally{
//    setSearching(false);
//   }
//  };

//  const addExternal=async item=>{
//   const payload={...item,totalCopies:1};

//   try{
//    await api.post(page==="Books"?"/books":"/dvds",payload);
//    await load();

//    setResults([]);

//    setPopularResults(prev=>
//     prev.filter(x=>
//      x.externalId!==item.externalId||
//      x.title!==item.title
//     )
//    );

//    setQuery("");
//    notify("Added to your catalogue.");
//   }catch(e){
//    fail(e);
//   }
//  };

//  const saveMember=async e=>{
//   e.preventDefault();

//   setBusy(true);

//   try{
//    if(edit){
//     await api.patch(`/users/${edit._id}`,{
//      name:form.name,
//      phone:form.phone
//     });
//    }else{
//     await api.post("/auth/register",{
//      name:form.name,
//      email:form.email,
//      password:form.password,
//      phone:form.phone
//     });
//    }

//    setModal("");
//    setEdit(null);

//    await load();
//    notify("Member saved successfully.");
//   }catch(e){
//    fail(e);
//   }finally{
//    setBusy(false);
//   }
//  };

//  const changeRole=async(m,role)=>{
//   try{
//    await api.patch(`/users/${m._id}/role`,{role});
//    await load();
//    notify(`${m.name} is now ${role}.`);
//   }catch(e){
//    fail(e);
//   }
//  };

//  const deleteMember=async m=>{
//   if(!confirm(`Delete member ${m.name}?`))return;

//   try{
//    await api.delete(`/users/${m._id}`);
//    await load();
//    notify("Member deleted.");
//   }catch(e){
//    fail(e);
//   }
//  };

//  const borrowItem=item=>{
//   setIssue({
//    memberId:"",
//    itemType:page==="Books"?"Book":"DVD",
//    itemId:item._id,
//    dueDate:new Date(Date.now()+14*86400000).toISOString().slice(0,10)
//   });

//   setModal("Issue");
//  };

//  const issueItem=async e=>{
//   e.preventDefault();

//   setBusy(true);
//   setError("");

//   try{
//    const payload=staff
//     ?issue
//     :{
//       itemType:issue.itemType,
//       itemId:issue.itemId,
//       dueDate:issue.dueDate
//      };

//    await api.post("/loans",payload);

//    setModal("");

//    setIssue({
//     memberId:"",
//     itemType:"Book",
//     itemId:"",
//     dueDate:""
//    });

//    await load();

//    notify(member?"Item borrowed successfully.":"Item issued successfully.");
//   }catch(e){
//    fail(e);
//   }finally{
//    setBusy(false);
//   }
//  };

//  const returnItem=async l=>{
//   try{
//    const r=await api.patch(`/loans/${l._id}/return`);

//    await load();
//    notify(`Returned. Fine: ${money(r.data.fine)}`);
//   }catch(e){
//    fail(e);
//   }
//  };

//  const fineAmount=l=>{
//   const lateDays=
//    l.status==="Issued"&&new Date(l.dueDate)<new Date()
//     ?Math.ceil((Date.now()-new Date(l.dueDate).getTime())/86400000)
//     :0;

//   return Math.max(Number(l.fine||0),lateDays*50);
//  };

//  const submitPayment=async e=>{
//   e.preventDefault();

//   if(busy)return;

//   if(!paymentForm.loanId||!paymentForm.walletAccount||paymentForm.demoPin!=="1234"){
//    setError("Please enter your wallet number and correct demo PIN (1234).");
//    return;
//   }

//   const loan=loans.find(
//    l=>String(l._id)===String(paymentForm.loanId)
//   );

//   if(!loan){
//    setError("Loan record not found. Please refresh and try again.");
//    return;
//   }

//   const amount=fineAmount(loan);

//   const transactionRef=`VLR-${Date.now()}-${Math.floor(1000+Math.random()*9000)}`;

//   setBusy(true);
//   setError("");

//   try{
//    const payload={
//     ...paymentForm,
//     transactionRef,
//     amount
//    };

//    const response=await api.post("/payments",payload);

//    const savedPayment=
//     response.data?.receipt||
//     response.data?.payment||
//     response.data||
//     {};

//    const receipt={
//     amount:savedPayment.amount??amount,
//     method:savedPayment.method||paymentForm.method,
//     walletAccount:savedPayment.walletAccount||paymentForm.walletAccount,
//     transactionRef:savedPayment.transactionRef||transactionRef,
//     createdAt:savedPayment.createdAt||new Date().toISOString()
//    };

//    setPaymentReceipt(receipt);
//    setModal("");

//    setPaymentForm({
//     loanId:"",
//     method:"Easypaisa",
//     walletAccount:"",
//     demoPin:""
//    });

//    await load();
//    notify("Demo payment successful.");
//   }catch(e){
//    setError(
//     e.response?.data?.message||
//     "Payment could not be processed. Please check the server payment route."
//    );
//   }finally{
//    setBusy(false);
//   }
//  };

//  const verifyPayment=async(p,status)=>{
//   try{
//    await api.patch(`/payments/${p._id}/verify`,{status});
//    await load();
//    notify(`Payment ${status.toLowerCase()}.`);
//   }catch(e){
//    fail(e);
//   }
//  };

//  const nav=[
//   ["Dashboard",LayoutDashboard],
//   ["Books",BookOpen],
//   ["DVDs",Disc3],
//   ["Members",Users],
//   ["My Member Portal",Users],
//   ["Issue & Return",ArrowLeftRight],
//   ["Overdue Books",Clock],
//   ["Fines & Payments",Wallet],
//   ["Borrowing History",FileText],
//   ["Settings",Settings]
//  ];

//  const visibleNav=staff
//   ?nav.filter(([n])=>n!=="My Member Portal")
//   :nav.filter(([n])=>[
//     "Dashboard",
//     "Books",
//     "DVDs",
//     "My Member Portal",
//     "Borrowing History",
//     "Fines & Payments",
//     "Settings"
//    ].includes(n));

//  const list=page==="Books"?books:dvds;

//  const filtered=list.filter(x=>
//   (x.title+" "+(x.author||x.director||"")+" "+(x.category||""))
//    .toLowerCase()
//    .includes(query.toLowerCase())
//  );

//  const myLoans=loans.filter(l=>{
//   if(!member)return true;

//   const loanMember=l.member?._id||l.member;

//   return String(loanMember)===String(user?.id||user?._id);
//  });

//  const overdue=myLoans.filter(
//   l=>l.status==="Issued"&&new Date(l.dueDate)<new Date()
//  );

//  const active=myLoans.filter(l=>l.status==="Issued");
//  const returned=myLoans.filter(l=>l.status==="Returned");

//  const unpaidFines=myLoans.filter(l=>
//   l.finePaid!==true&&fineAmount(l)>0
//  );

//  const selectedPaymentLoan=myLoans.find(
//   l=>String(l._id)===String(paymentForm.loanId)
//  );

//  const chart=staff
//   ?[
//     {name:"Books",count:stats.books||0},
//     {name:"DVDs",count:stats.dvds||0},
//     {name:"Members",count:stats.members||0},
//     {name:"Active loans",count:stats.activeLoans||0}
//    ]
//   :[
//     {name:"Books",count:stats.books||0},
//     {name:"DVDs",count:stats.dvds||0},
//     {name:"Borrowed",count:stats.borrowed||myLoans.length},
//     {name:"Active",count:stats.active||active.length},
//     {name:"Overdue",count:stats.overdue||overdue.length}
//    ];

//  useEffect(()=>{
//   if(!user||!["Books","DVDs"].includes(page)){
//     setPopularLoading(false);
//     return;
//   }

//   let cancelled=false;
//   const cacheKey=`velora_popular_${page}`;

//   const loadPopular=async()=>{
//     setPopularLoading(true);
//     setPopularResults([]);

//     try{
//       const cached=sessionStorage.getItem(cacheKey);

//       if(cached){
//         const cachedResults=JSON.parse(cached);

//         if(Array.isArray(cachedResults)&&cachedResults.length>0){
//           if(!cancelled){
//             setPopularResults(cachedResults);
//             setPopularLoading(false);
//           }
//           return;
//         }
//       }

//       const endpoint=page==="Books"?"google-books":"dvds";

//       const searches=page==="Books"
//          ?["popular books"]
//         :["popular movies and TV shows"];

//       let data=[];

//       for(const searchTerm of searches){
//         const response=await api.get(`/search/${endpoint}`,{
//           params:{q:searchTerm},
//           timeout:25000
//         });

//         if(Array.isArray(response.data)&&response.data.length){
//           data=response.data;
//           break;
//         }
//       }

//       if(!cancelled){
//         setPopularResults(data);

//         if(data.length){
//           sessionStorage.setItem(cacheKey,JSON.stringify(data));
//         }
//       }
//     }catch(error){
//       if(!cancelled){
//         setPopularResults([]);
//         console.error("Popular suggestions error:",error);
//       }
//     }finally{
//       if(!cancelled)setPopularLoading(false);
//     }
//   };

//   loadPopular();

//   return()=>{
//     cancelled=true;
//   };
//  },[page,user]);

//  const card=(label,value,Icon,sub)=>
//   <div className="stat-card hover-float">
//    <div className="stat-icon"><Icon size={20}/></div>
//    <span>{label}</span>
//    <strong>{value??0}</strong>
//    <small>{sub}</small>
//   </div>;

//  // MOBILE RESPONSIVE TABLE: BOOKS AND DVDS
//  const itemTable=(items,type)=>
//   <div className="table-wrap">
//    <table>
//     <thead>
//      <tr>
//       <th>Title</th>
//       <th>{type==="Book"?"Author / ISBN":"Director"}</th>
//       <th>Category</th>
//       <th>Copies</th>
//       <th>Availability</th>
//       {(staff||member)&&<th>Actions</th>}
//      </tr>
//     </thead>

//     <tbody>
//      {items.map(x=>
//       <tr key={x._id}>
//        <td data-label="Title">
//         <div className="item-cell">
//          {x.image
//           ?<img src={x.image} onError={e=>e.currentTarget.src=imageFallback}/>
//           :<div className="mini-cover"><BookOpen size={18}/></div>
//          }

//          <div>
//           <b>{x.title}</b>
//           <small>{x.description?.slice(0,70)}</small>
//          </div>
//         </div>
//        </td>

//        <td data-label={type==="Book"?"Author / ISBN":"Director"}>
//         {type==="Book"
//          ?`${x.author||"—"}${x.isbn?` · ${x.isbn}`:""}`
//          :x.director||"—"
//         }
//        </td>

//        <td data-label="Category">{x.category||"General"}</td>
//        <td data-label="Copies">{x.totalCopies}</td>

//        <td data-label="Availability">
//         <span className={x.availableCopies>0?"pill good":"pill warn"}>
//          {x.availableCopies} available
//         </span>
//        </td>

//        {(staff||member)&&
//         <td data-label="Actions">
//          {staff&&<>
//           <button
//            className="icon-btn"
//            onClick={()=>editItem(x,type)}
//            title="Edit"
//           >
//            <Settings size={16}/>
//           </button>

//           <button
//            className="icon-btn danger"
//            onClick={()=>removeItem(x,type)}
//            title="Delete"
//           >
//            <Trash2 size={16}/>
//           </button>
//          </>}

//          {member&&x.availableCopies>0&&
//           <button
//            className="small-primary"
//            onClick={()=>borrowItem(x)}
//           >
//            Borrow
//           </button>
//          }

//          {member&&x.availableCopies<=0&&
//           <span className="pill warn">Unavailable</span>
//          }
//         </td>
//        }
//       </tr>
//      )}
//     </tbody>
//    </table>

//    {!items.length&&
//     <div className="empty">
//      No {type.toLowerCase()} found yet.
//      {member
//       ?"Add a title to start your personal catalogue."
//       :"Try another search or add a title."
//      }
//     </div>
//    }
//   </div>;

//  if(!user)return(
//   <div className="auth-screen">
//    <div className="auth-art">
//     <div className="auth-brand"><Library/> VELORA</div>

//     <div className="auth-copy">
//      <span>THE ART OF DISCOVERY</span>
//      <h1>Every story<br/>finds its place.</h1>
//      <p>A thoughtful space for curious minds, timeless stories and new discoveries.</p>
//     </div>

//     <div className="auth-image">
//      <img src="https://images.unsplash.com/photo-1507842217343-583bb7270b66?w=1000&q=85"/>
//     </div>
//    </div>

//    <form className="auth-panel" onSubmit={submitAuth}>
//     <div className="eyebrow">WELCOME TO VELORA</div>

//     <div className="portal-tabs">
//      <button
//       type="button"
//       className={portal==="member"?"active":""}
//       onClick={()=>{
//        setPortal("member");
//        setAuthMode("login");
//        setError("");
//        setAuth({
//         name:"",
//         email:"",
//         password:"",
//         phone:"",
//         staffCode:""
//        });
//       }}
//      >
//       Member Login
//      </button>

//      <button
//       type="button"
//       className={portal==="admin"?"active":""}
//       onClick={()=>{
//        setPortal("admin");
//        setAuthMode("login");
//        setError("");
//        setAuth({
//         name:"",
//         email:"",
//         password:"",
//         phone:"",
//         staffCode:""
//        });
//       }}
//      >
//       Admin / Staff Login
//      </button>
//     </div>

//     <h2>
//      {portal==="admin"
//       ?authMode==="login"
//        ?"Admin / Staff sign in"
//        :"Create Staff account"
//       :authMode==="login"
//        ?"Welcome back"
//        :"Create your account"
//      }
//     </h2>

//     <p>
//      {portal==="admin"
//       ?authMode==="login"
//        ?"Sign in with your Admin or Staff account."
//        :"Register as Staff using the shared Staff registration code."
//       :"Sign in to continue your library journey."
//      }
//     </p>

//     {authMode==="register"&&portal==="member"&&<>
//      <label>
//       Full name
//       <input
//        required
//        value={auth.name}
//        onChange={e=>setAuth({...auth,name:e.target.value})}
//        placeholder="Your name"
//       />
//      </label>

//      <label>
//       Phone
//       <input
//        value={auth.phone}
//        onChange={e=>setAuth({...auth,phone:e.target.value})}
//        placeholder="Phone number"
//       />
//      </label>
//     </>}

//     {authMode==="register"&&portal==="admin"&&<>
//      <label>
//       Staff full name
//       <input
//        required
//        value={auth.name}
//        onChange={e=>setAuth({...auth,name:e.target.value})}
//        placeholder="Staff name"
//       />
//      </label>

//      <label>
//       Shared Staff registration code
//       <input
//        required
//        type="password"
//        value={auth.staffCode}
//        onChange={e=>setAuth({...auth,staffCode:e.target.value})}
//        placeholder="Enter shared Staff code"
//       />
//      </label>
//     </>}

//     <label>
//      Email address
//      <input
//       required
//       type="email"
//       value={auth.email}
//       onChange={e=>setAuth({...auth,email:e.target.value})}
//       placeholder="you@example.com"
//      />
//     </label>

//     <label>
//      Password
//      <input
//       required
//       minLength="6"
//       type="password"
//       value={auth.password}
//       onChange={e=>setAuth({...auth,password:e.target.value})}
//       placeholder="At least 6 characters"
//      />
//     </label>

//     {error&&<div className="error">{error}</div>}

//     <button className="primary-btn full" disabled={busy}>
//      {busy
//       ?"Please wait…"
//       :authMode==="login"
//        ?"Sign in"
//        :portal==="admin"
//         ?"Create Staff account"
//         :"Create account"
//      }
//      <span>→</span>
//     </button>

//     <div className="switch-auth">
//      {authMode==="login"
//       ?"Don't have an account?"
//       :"Already have an account?"
//      }

//      <button
//       type="button"
//       onClick={()=>{
//        setAuthMode(authMode==="login"?"register":"login");
//        setError("");
//       }}
//      >
//       {authMode==="login"?"Create account":"Sign in"}
//      </button>
//     </div>

//     <small className="auth-note">
//      {portal==="admin"
//       ?authMode==="register"
//        ?"Staff accounts require the shared registration code. Admin accounts are created by the library owner."
//        :"Sign in with your Admin or Staff account."
//       :"New registrations are always Member accounts."
//      }
//     </small>
//    </form>
//   </div>
//  );

//  return(
//   <div className="app-shell">
//    <header className="topbar">
//     <button
//      className="mobile-menu"
//      onClick={()=>setMobileOpen(!mobileOpen)}
//     >
//      {mobileOpen?<X/>:<Menu/>}
//     </button>

//     <div className="brand">
//      <span className="brand-mark"><Library size={20}/></span>
//      <b>VELORA</b>
//      <small>LIBRARY</small>
//     </div>

//     <nav className={mobileOpen?"topnav open":"topnav"}>
//      {visibleNav.map(([n,I])=>
//       <button
//        key={n}
//        className={page===n?"nav-link active":"nav-link"}
//        onClick={()=>{
//         setPage(n);
//         setMobileOpen(false);
//         setQuery("");
//         setResults([]);
//         setError("");
//        }}
//       >
//        <I size={16}/>
//        {n}
//       </button>
//      )}
//     </nav>

//     <div className="top-user">
//      <div className="avatar">{user.name?.[0]?.toUpperCase()}</div>

//      <div>
//       <b>{user.name}</b>
//       <small>{user.role}</small>
//      </div>

//      <button
//       className="icon-btn"
//       onClick={logout}
//       title="Sign out"
//      >
//       <LogOut size={17}/>
//      </button>
//     </div>
//    </header>

//    <main className="main-content">
//     <div className="welcome-row">
//      <div>
//       <div className="eyebrow">YOUR PERSONAL LIBRARY SPACE</div>

//       <h1>
//        {page==="Dashboard"
//         ?staff
//          ?"A better way to manage your library."
//          :"Your reading journey, in one place."
//         :page
//        }
//       </h1>

//       <p>
//        {page==="Dashboard"
//         ?"Discover, organize and keep every story within reach."
//         :`Explore and manage your ${page.toLowerCase()} with ease.`
//        }
//       </p>
//      </div>

//      {((staff&&["Books","DVDs","Members"].includes(page))||
//        (member&&["Books","DVDs"].includes(page)))&&
//       <button
//        className="primary-btn"
//        onClick={()=>
//         page==="Members"
//          ?openAdd("Member")
//          :openAdd(page==="DVDs"?"DVD":"Book")
//        }
//       >
//        <Plus size={17}/>
//        {page==="Members"
//         ?"Add member"
//         :page==="DVDs"
//          ?"Add DVD"
//          :"Add book"
//        }
//       </button>
//      }
//     </div>

//     {error&&
//      <div className="error banner">
//       <AlertCircle size={17}/>
//       {error}
//       <button onClick={()=>setError("")}>×</button>
//      </div>
//     }

//     {page==="Dashboard"&&<>
//      <section className="hero-banner">
//       <div>
//        <span>CURATED FOR YOUR NEXT CHAPTER</span>
//        <h2>Make room for<br/><i>new discoveries.</i></h2>
//        <p>
//         One beautiful place to care for your collection and the people who love it.
//        </p>
//        <button onClick={()=>setPage("Books")}>
//         Explore collection <span>↗</span>
//        </button>
//       </div>

//       <div className="hero-photo">
//        <img src="https://images.unsplash.com/photo-1521587760476-6c12a4b040da?w=1100&q=85"/>
//       </div>
//      </section>

//      <section className="stats-grid">
//       {staff?<>
//        {card("Books in collection",stats.books,BookOpen,"Across your catalogue")}
//        {card("DVD titles",stats.dvds,Disc3,"Films and series")}
//        {card("Library members",stats.members,Users,"Registered members")}
//        {card("Active loans",stats.activeLoans,ArrowLeftRight,"Currently borrowed")}
//       </>:<>
//        {card("Books in your catalogue",stats.books,BookOpen,"Your personal books")}
//        {card("DVD titles",stats.dvds,Disc3,"Your personal DVDs")}
//        {card("Currently borrowed",stats.active??active.length,ArrowLeftRight,"Items not yet returned")}
//        {card("Overdue items",stats.overdue??overdue.length,Clock,"Please return soon")}
//       </>}
//      </section>

//      <section className="dashboard-grid">
//       <div className="panel">
//        <div className="panel-head">
//         <div>
//          <span className="eyebrow">
//           {staff?"COLLECTION OVERVIEW":"YOUR COLLECTION OVERVIEW"}
//          </span>
//          <h3>Your library at a glance</h3>
//         </div>

//         {staff&&
//          <button className="text-btn" onClick={()=>setPage("Reports")}>
//           View reports ↗
//          </button>
//         }
//        </div>

//        <div className="chart-box">
//         <ResponsiveContainer width="100%" height="100%">
//          <BarChart data={chart}>
//           <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#eee5e1"/>
//           <XAxis dataKey="name" axisLine={false} tickLine={false}/>
//           <YAxis allowDecimals={false} axisLine={false} tickLine={false}/>
//           <Tooltip/>
//           <Bar dataKey="count" fill="#873d50" radius={[7,7,0,0]}/>
//          </BarChart>
//         </ResponsiveContainer>
//        </div>
//       </div>

//       <div className="panel quote-panel">
//        <Sparkles size={23}/>
//        <span className="eyebrow">A LITTLE LIBRARY WISDOM</span>
//        <h3>“A room without books is like a body without a soul.”</h3>
//        <small>— Marcus Tullius Cicero</small>
//        <img src="https://images.unsplash.com/photo-1519682337058-a94d519337bc?w=500&q=80"/>
//       </div>
//      </section>
//     </>}

//     {["Books","DVDs"].includes(page)&&<>
//      <div className="search-row">
//       <div className="searchbox">
//        <Search size={18}/>
//        <input
//         value={query}
//         onChange={e=>setQuery(e.target.value)}
//         placeholder={`Search ${page.toLowerCase()} in your catalogue…`}
//        />
//       </div>

//       <button className="outline-btn" onClick={searchExternal}>
//        <Globe size={16}/>
//        Search {page==="Books"?"Google Books":"online titles"}
//       </button>
//      </div>

//      {query.trim().length<2&&
//       <section className="panel results-panel">
//        <div className="panel-head">
//         <div>
//          <span className="eyebrow">
//           {page==="Books"?"READER FAVOURITES":"POPULAR ENTERTAINMENT"}
//          </span>
//          <h3>{page==="Books"?"Popular Reads":"Popular Movies & Shows"}</h3>
//          <p>
//           {page==="Books"
//            ?"Discover popular books for your next read."
//            :"Explore popular movies and shows for your collection."
//           }
//          </p>
//         </div>
//         <span className="pill good">Suggested</span>
//        </div>

//        {popularLoading&&
//         <div className="search-status">Finding popular suggestions…</div>
//        }

//        {!popularLoading&&popularResults.length>0&&
//         <div className="result-grid">
//          {popularResults.slice(0,8).map((r,i)=>
//           <div className="result-card" key={r.externalId||r.title||i}>
//            {r.image
//             ?<img src={r.image} onError={e=>e.currentTarget.src=imageFallback}/>
//             :<div className="result-placeholder"><BookOpen/></div>
//            }
//            <b>{r.title}</b>
//            <small>{r.author||r.category||"Popular selection"}</small>
//            <button className="small-primary" onClick={()=>addExternal(r)}>
//             ＋ Add to library
//            </button>
//           </div>
//          )}
//         </div>
//        }

//        {!popularLoading&&popularResults.length===0&&
//         <div className="empty">Popular suggestions are temporarily unavailable.</div>
//        }
//       </section>
//      }

//      {query.trim().length>=2&&
//       <section className="panel results-panel">
//        <div className="panel-head">
//         <div>
//          <span className="eyebrow">ONLINE CATALOGUE</span>
//          <h3>{searching?"Searching…":"Search suggestions"}</h3>
//         </div>

//         <button
//          className="text-btn"
//          onClick={()=>{
//           setResults([]);
//           setQuery("");
//           setSearchAttempted(false);
//          }}
//         >
//          Clear
//         </button>
//        </div>

//        {searching&&
//         <div className="search-status">
//          Finding matching {page.toLowerCase()}…
//         </div>
//        }

//        {!searching&&results.length>0&&
//         <div className="result-grid">
//          {results.map((r,i)=>
//           <div className="result-card" key={r.externalId||i}>
//            {r.image
//             ?<img src={r.image} onError={e=>e.currentTarget.src=imageFallback}/>
//             :<div className="result-placeholder"><BookOpen/></div>
//            }

//            <b>{r.title}</b>
//            <small>{r.author||r.category||"Title"}</small>

//            <button className="small-primary" onClick={()=>addExternal(r)}>
//             ＋ Add to library
//            </button>
//           </div>
//          )}
//         </div>
//        }

//        {!searching&&searchAttempted&&results.length===0&&
//         <div className="empty">
//          No online matches found. Try another title or spelling.
//         </div>
//        }
//       </section>
//      }

//      {itemTable(filtered,page==="Books"?"Book":"DVD")}
//     </>}

//     {page==="My Member Portal"&&
//      <div className="stack">
//       <section className="member-hero">
//        <div>
//         <span className="eyebrow">WELCOME TO YOUR LIBRARY</span>
//         <h2>Your personal reading space.</h2>
//         <p>Keep track of your books, borrowing activity and library journey.</p>
//        </div>
//        <img
//         src="https://images.unsplash.com/photo-1507842217343-583bb7270b66?w=500&q=80"
//         alt="Beautiful library bookshelf"
//        />
//       </section>

//       <section className="stats-grid">
//        {card("Total borrowed",myLoans.length,BookOpen,"All borrowing records")}
//        {card("Currently borrowed",active.length,ArrowLeftRight,"Items not yet returned")}
//        {card("Overdue items",overdue.length,Clock,"Please return soon")}
//        {card("Returned items",returned.length,CheckCircle2,"Completed loans")}
//       </section>

//       <div className="panel">
//        <div className="panel-head">
//         <div>
//          <span className="eyebrow">YOUR ACCOUNT</span>
//          <h3>Member profile</h3>
//         </div>
//         <span className="pill good">Member account</span>
//        </div>

//        <div className="member-profile-grid">
//         <div><small>Full name</small><b>{user.name}</b></div>
//         <div><small>Email address</small><b>{user.email}</b></div>
//         <div><small>Member ID</small><b>{user.memberCode||"—"}</b></div>
//         <div><small>Phone</small><b>{user.phone||"Not added"}</b></div>
//        </div>
//       </div>

//       <div className="panel">
//        <div className="panel-head">
//         <div>
//          <span className="eyebrow">YOUR BORROWING RECORD</span>
//          <h3>Books & DVDs you have borrowed</h3>
//         </div>
//        </div>

//        <LoanTable loans={myLoans} staff={false}/>
//       </div>
//      </div>
//     }

//     {page==="Members"&&
//      <div className="panel">
//       {staff?
//        <div className="table-wrap">
//         <table>
//          <thead>
//           <tr>
//            <th>Member</th>
//            <th>Email</th>
//            <th>Phone</th>
//            <th>Member ID</th>
//            <th>Role</th>
//            <th>Actions</th>
//           </tr>
//          </thead>

//          <tbody>
//           {members.map(m=>
//            <tr key={m._id}>
//             <td data-label="Member"><b>{m.name}</b></td>
//             <td data-label="Email">{m.email}</td>
//             <td data-label="Phone">{m.phone||"—"}</td>
//             <td data-label="Member ID">{m.memberCode||"—"}</td>

//             <td data-label="Role">
//              {user.role==="Admin"&&m.role!=="Admin"?
//               <select
//                className="role-select"
//                value={m.role}
//                onChange={e=>changeRole(m,e.target.value)}
//               >
//                <option>Member</option>
//                <option>Staff</option>
//               </select>
//               :<span className="pill">{m.role}</span>
//              }
//             </td>

//             <td data-label="Actions">
//              <button
//               className="icon-btn"
//               onClick={()=>{
//                setEdit(m);
//                setForm({
//                 name:m.name,
//                 phone:m.phone||"",
//                 email:m.email
//                });
//                setModal("Member");
//               }}
//              >
//               <Settings size={16}/>
//              </button>

//              {user.role==="Admin"&&
//               <button className="icon-btn danger" onClick={()=>deleteMember(m)}>
//                <Trash2 size={16}/>
//               </button>
//              }
//             </td>
//            </tr>
//           )}
//          </tbody>
//         </table>
//        </div>
//        :<div className="empty">Member management is available to staff.</div>
//       }
//      </div>
//     }

//     {page==="Issue & Return"&&
//      <div className="panel">
//       <div className="panel-head">
//        <h3>Currently issued items</h3>

//        {staff&&
//         <button
//          className="primary-btn"
//          onClick={()=>{
//           setIssue({
//            memberId:"",
//            itemType:"Book",
//            itemId:"",
//            dueDate:new Date(Date.now()+14*86400000).toISOString().slice(0,10)
//           });
//           setModal("Issue");
//          }}
//         >
//          <Plus size={16}/> Issue item
//         </button>
//        }
//       </div>

//       <LoanTable loans={active} staff={staff} onReturn={returnItem}/>
//      </div>
//     }

//     {page==="Overdue Books"&&
//      <div className="panel">
//       <div className="panel-head">
//        <h3>Overdue items</h3>
//        <span className="pill warn">{overdue.length} overdue</span>
//       </div>

//       <LoanTable loans={overdue} staff={staff} onReturn={returnItem}/>
//      </div>
//     }

//     {page==="Borrowing History"&&
//      <div className="panel">
//       <section className="member-hero">
//        <div>
//         <span className="eyebrow">YOUR READING JOURNEY</span>
//         <h2>Every book has a story.</h2>
//         <p>Look back at the books and DVDs you have borrowed and returned.</p>
//        </div>
//        <img
//         src="https://images.unsplash.com/photo-1495446815901-a7297e633e8d?w=500&q=80"
//         alt="Books and reading history"
//        />
//       </section>

//       <div className="panel-head">
//        <h3>{staff?"All borrowing records":"Your borrowing history"}</h3>
//       </div>

//       <LoanTable loans={myLoans} staff={staff} onReturn={returnItem}/>
//      </div>
//     }

//     {page==="Fines & Payments"&&
//      <div className="stack">
//       <section className="member-hero">
//        <div>
//         <span className="eyebrow">PAYMENT CENTRE</span>
//         <h2>Stay on top of your payments.</h2>
//         <p>Review outstanding fines and keep your library account up to date.</p>
//        </div>
//        <img
//         src="https://images.unsplash.com/photo-1554224155-6726b3ff858f?w=500&q=80"
//         alt="Payment and finance documents"
//        />
//       </section>

//       <div className="panel">
//        <div className="panel-head">
//         <div>
//          <span className="eyebrow">OUTSTANDING FINES</span>
//          <h3>Fine & payment centre</h3>
//         </div>
//        </div>

//        <div className="fine-list">
//         {unpaidFines.map(l=>
//          <div className="fine-row" key={l._id}>
//           <div>
//            <b>{l.itemTitle}</b>
//            <small>{l.member?.name||user.name} · Due {date(l.dueDate)}</small>
//           </div>

//           <strong>{money(fineAmount(l))}</strong>

//           {member&&
//            <button
//             className="small-primary"
//             onClick={()=>{
//              setPaymentForm({
//               loanId:l._id,
//               method:"Easypaisa",
//               walletAccount:"",
//               demoPin:""
//              });
//              setModal("Payment");
//             }}
//            >
//             Pay fine
//            </button>
//           }
//          </div>
//         )}

//         {!unpaidFines.length&&
//          <div className="empty">You have no outstanding fines.</div>
//         }
//        </div>
//       </div>

//       <div className="panel">
//        <div className="panel-head">
//         <h3>Payment history</h3>
//         <span className="pill">{payments.length} records</span>
//        </div>

//        <div className="table-wrap">
//         <table>
//          <thead>
//           <tr>
//            <th>Method</th>
//            <th>Wallet account</th>
//            <th>Transaction ID</th>
//            <th>Amount</th>
//            <th>Status</th>
//            {staff&&<th>Verify</th>}
//           </tr>
//          </thead>

//          <tbody>
//           {payments.map(p=>
//            <tr key={p._id}>
//             <td data-label="Method">{p.method}</td>
//             <td data-label="Wallet account">{p.walletAccount||"—"}</td>
//             <td data-label="Transaction ID">{p.transactionRef}</td>
//             <td data-label="Amount">{money(p.amount)}</td>

//             <td data-label="Status">
//              <span className={`pill ${p.status==="Verified"?"good":p.status==="Rejected"?"warn":""}`}>
//               {p.status==="Verified"?"Successful":p.status}
//              </span>
//             </td>

//             {staff&&
//              <td data-label="Verify">
//               {p.status==="Pending"&&<>
//                <button className="small-primary" onClick={()=>verifyPayment(p,"Verified")}>
//                 Verify
//                </button>
//                {" "}
//                <button className="small-danger" onClick={()=>verifyPayment(p,"Rejected")}>
//                 Reject
//                </button>
//               </>}
//              </td>
//             }
//            </tr>
//           )}
//          </tbody>
//         </table>

//         {!payments.length&&
//          <div className="empty">No payment records yet.</div>
//         }
//        </div>

//        {/* <p className="notice">
//         Demo payment mode: this screen simulates a wallet payment and creates a receipt.
//         No real money is transferred and no real wallet PIN or OTP is requested.
//        </p> */}
//       </div>
//      </div>
//     }

//     {page==="Reports"&&staff&&
//      <div className="stats-grid">
//       {card("Books",stats.books,BookOpen,"Catalogue")}
//       {card("DVDs",stats.dvds,Disc3,"Catalogue")}
//       {card("Overdue",stats.overdueLoans,AlertCircle,"Needs attention")}
//       {card("Pending payments",stats.pendingPayments,Wallet,"Awaiting review")}
//      </div>
//     }

//     {page==="Settings"&&
//      <div className="settings-grid">
//       <div className="panel">
//        <ShieldCheck size={24}/>
//        <h3>Account & access</h3>
//        <p>{user.name} · {user.email}</p>
//        <span className="pill">{user.role}</span>
//        {/* <p className="muted">
//         Your account is protected with token-based authentication.
//        </p> */}
//       </div>

//       <div className="panel">
//        <Settings size={24}/>
//        <h3>Library preferences</h3>
//        <p>Fine rate: {money(50)} per overdue day .</p>
//        {/* <p className="muted">
//         Change FINE_PER_DAY in server/.env and restart the API to adjust it.
//        </p> */}
//       </div>
//      </div>
//     }
//    </main>

//    {modal&&
//     <div
//      className="modal-backdrop"
//      onMouseDown={e=>{
//       if(e.target===e.currentTarget)setModal("");
//      }}
//     >
//      <form
//       className="modal"
//       onSubmit={
//        modal==="Book"||modal==="DVD"
//         ?saveItem
//         :modal==="Member"
//          ?saveMember
//          :modal==="Issue"
//           ?issueItem
//           :submitPayment
//       }
//      >
//       <div className="modal-head">
//        <div>
//         <span className="eyebrow">VELORA LIBRARY</span>
//         <h3>
//          {edit?"Edit":"Add"}{" "}
//          {modal==="Book"
//           ?"book"
//           :modal==="DVD"
//            ?"DVD"
//            :modal==="Member"
//             ?"member"
//             :modal==="Issue"
//              ?"issue details"
//              :"demo payment"
//          }
//         </h3>
//        </div>

//        <button type="button" className="icon-btn" onClick={()=>setModal("")}>
//         <X/>
//        </button>
//       </div>

//       {["Book","DVD"].includes(modal)&&<>
//        <label>
//         Title
//         <input
//          required
//          value={form.title||""}
//          onChange={e=>setForm({...form,title:e.target.value})}
//         />
//        </label>

//        {modal==="Book"?
//         <>
//          <label>
//           Author
//           <input
//            value={form.author||""}
//            onChange={e=>setForm({...form,author:e.target.value})}
//           />
//          </label>

//          <label>
//           ISBN (optional)
//           <input
//            value={form.isbn||""}
//            onChange={e=>setForm({...form,isbn:e.target.value})}
//           />
//          </label>
//         </>
//         :
//         <label>
//          Director
//          <input
//           value={form.director||""}
//           onChange={e=>setForm({...form,director:e.target.value})}
//          />
//         </label>
//        }

//        <label>
//         Category
//         <input
//          value={form.category||""}
//          onChange={e=>setForm({...form,category:e.target.value})}
//         />
//        </label>

//        <label>
//         Total copies
//         <input
//          required
//          min="1"
//          type="number"
//          value={form.totalCopies??1}
//          onChange={e=>setForm({...form,totalCopies:e.target.value})}
//         />
//        </label>

//        <label>
//         Description
//         <textarea
//          value={form.description||""}
//          onChange={e=>setForm({...form,description:e.target.value})}
//         />
//        </label>

//        <label>
//         Cover image URL (optional)
//         <input
//          value={form.image||""}
//          onChange={e=>setForm({...form,image:e.target.value})}
//         />
//        </label>
//       </>}

//       {modal==="Member"&&<>
//        <label>
//         Full name
//         <input
//          required
//          value={form.name||""}
//          onChange={e=>setForm({...form,name:e.target.value})}
//         />
//        </label>

//        {!edit&&<>
//         <label>
//          Email
//          <input
//           required
//           type="email"
//           value={form.email||""}
//           onChange={e=>setForm({...form,email:e.target.value})}
//          />
//         </label>

//         <label>
//          Temporary password
//          <input
//           required
//           minLength="6"
//           type="password"
//           value={form.password||""}
//           onChange={e=>setForm({...form,password:e.target.value})}
//          />
//         </label>
//        </>}

//        <label>
//         Phone
//         <input
//          value={form.phone||""}
//          onChange={e=>setForm({...form,phone:e.target.value})}
//         />
//        </label>
//       </>}

//       {modal==="Issue"&&<>
//        {staff?
//         <>
//          <label>
//           Member
//           <select
//            required
//            value={issue.memberId}
//            onChange={e=>setIssue({...issue,memberId:e.target.value})}
//           >
//            <option value="">Select member</option>
//            {members.filter(m=>m.role==="Member").map(m=>
//             <option key={m._id} value={m._id}>
//              {m.name} — {m.memberCode}
//             </option>
//            )}
//           </select>
//          </label>

//          <label>
//           Item type
//           <select
//            value={issue.itemType}
//            onChange={e=>setIssue({...issue,itemType:e.target.value,itemId:""})}
//           >
//            <option>Book</option>
//            <option>DVD</option>
//           </select>
//          </label>

//          <label>
//           Available item
//           <select
//            required
//            value={issue.itemId}
//            onChange={e=>setIssue({...issue,itemId:e.target.value})}
//           >
//            <option value="">Select item</option>
//            {(issue.itemType==="Book"?books:dvds)
//             .filter(x=>x.availableCopies>0)
//             .map(x=>
//              <option key={x._id} value={x._id}>
//               {x.title} ({x.availableCopies} available)
//              </option>
//             )
//            }
//           </select>
//          </label>
//         </>
//         :
//         <div className="payment-instructions">
//          <b>Borrowing item</b>
//          <p>{issue.itemType} selected from your personal catalogue.</p>
//          <p>You are borrowing this item using your Member account.</p>
//         </div>
//        }

//        <label>
//         Due date
//         <input
//          required
//          type="date"
//          min={new Date(Date.now()+86400000).toISOString().slice(0,10)}
//          value={issue.dueDate}
//          onChange={e=>setIssue({...issue,dueDate:e.target.value})}
//         />
//        </label>
//       </>}

//       {modal==="Payment"&&<>
//        <div className="payment-instructions">
//         <b>Secure demo wallet checkout</b>
//         <p>
//          Select a wallet, enter the account number and use the demo PIN to
//          simulate confirmation. This does not connect to a real wallet.
//         </p>
//        </div>

//        <div className="payment-amount-card">
//         <span>Fine amount to pay</span>
//         <strong>{money(selectedPaymentLoan?fineAmount(selectedPaymentLoan):0)}</strong>
//        </div>

//        <label>
//         Payment method
//         <select
//          required
//          value={paymentForm.method}
//          onChange={e=>setPaymentForm({...paymentForm,method:e.target.value})}
//         >
//          <option value="Easypaisa">Easypaisa</option>
//          <option value="JazzCash">JazzCash</option>
//         </select>
//        </label>

//        <label>
//         Wallet account number
//         <input
//          required
//          type="tel"
//          inputMode="numeric"
//          autoComplete="off"
//          value={paymentForm.walletAccount}
//          onChange={e=>setPaymentForm({...paymentForm,walletAccount:e.target.value})}
//          placeholder="03XXXXXXXXX"
//         />
//        </label>

//        <label>
//         Demo PIN
//         <input
//          required
//          type="password"
//          inputMode="numeric"
//          maxLength="4"
//          autoComplete="off"
//          value={paymentForm.demoPin}
//          onChange={e=>setPaymentForm({...paymentForm,demoPin:e.target.value.replace(/\D/g,"").slice(0,4)})}
//          placeholder="Enter 4-digit demo PIN"
//         />
//        </label>

//        <small className="muted">
//         Demo PIN is 1234. Never enter your real Easypaisa or JazzCash PIN or OTP.
//         No money will be transferred.
//        </small>
//       </>}

//       <div className="modal-actions">
//        <button type="button" className="outline-btn" onClick={()=>setModal("")}>
//         Cancel
//        </button>

//        <button
//         type="submit"
//         className="primary-btn"
//         disabled={busy}
//        >
//         {busy
//          ?"Processing..."
//          :modal==="Issue"
//           ?member?"Confirm borrow":"Confirm issue"
//           :modal==="Payment"
//            ?"Confirm Payment"
//            :edit
//             ?"Save changes"
//             :"Save"
//         }
//        </button>
//       </div>
//      </form>
//     </div>
//    }

//    {paymentReceipt&&
//     <div className="payment-receipt-overlay">
//      <div className="payment-receipt-card">
//       <div className="receipt-success-icon">
//        <CheckCircle2 size={48}/>
//       </div>

//       <span className="eyebrow">VELORA LIBRARY RECEIPT</span>
//       <h2>Payment Successful!</h2>
//       <p className="receipt-subtitle">Your demo payment has been completed.</p>

//       <strong className="receipt-amount">
//        {money(paymentReceipt.amount)}
//       </strong>

//       <div className="receipt-details">
//        <div><span>Payment method</span><b>{paymentReceipt.method}</b></div>
//        <div><span>Wallet account</span><b>{paymentReceipt.walletAccount||"—"}</b></div>
//        <div><span>Transaction ID</span><b>{paymentReceipt.transactionRef}</b></div>
//        <div><span>Date & time</span><b>{new Date(paymentReceipt.createdAt||Date.now()).toLocaleString()}</b></div>
//        <div><span>Status</span><b className="receipt-status">Successful</b></div>
//       </div>

//       <p className="receipt-disclaimer">
//        Demo receipt only. No real money was transferred and no real wallet PIN was used.
//       </p>

//       <button
//        className="primary-btn full"
//        onClick={()=>{
//         setPaymentReceipt(null);
//         setPage("Fines & Payments");
//        }}
//       >
//        Done
//       </button>
//      </div>
//     </div>
//    }

//    {toast&&
//     <div className="toast">
//      <CheckCircle2 size={18}/>
//      {toast}
//     </div>
//    }
//   </div>
//  );
// }

// function LoanTable({loans,staff,onReturn}){
//  return(
//   <div className="table-wrap">
//    <table>
//     <thead>
//      <tr>
//       <th>Item</th>
//       <th>Member</th>
//       <th>Issue date & time</th>
//       <th>Due date</th>
//       <th>Return date</th>
//       <th>Status</th>
//       <th>Action</th>
//      </tr>
//     </thead>

//     <tbody>
//      {loans.map(l=>
//       <tr key={l._id}>
//        <td data-label="Item">
//         <b>{l.itemTitle}</b>
//         <small>{l.itemType}</small>
//        </td>

//        <td data-label="Member">
//         <b>{l.member?.name||"You"}</b>
//         {l.member?.email&&<small>{l.member.email}</small>}
//         {l.member?.memberCode&&<small>{l.member.memberCode}</small>}
//        </td>

//        <td data-label="Issue date & time">
//         {l.issueDate?new Date(l.issueDate).toLocaleString():"—"}
//        </td>

//        <td data-label="Due date">{date(l.dueDate)}</td>
//        <td data-label="Return date">{l.returnDate?date(l.returnDate):"—"}</td>

//        <td data-label="Status">
//         <span className={`pill ${l.status==="Returned"?"good":new Date(l.dueDate)<new Date()?"warn":""}`}>
//          {l.status==="Issued"&&new Date(l.dueDate)<new Date()
//           ?"Overdue"
//           :l.status
//          }
//         </span>
//        </td>

//        <td data-label="Action">
//         {l.status==="Issued"&&staff&&
//          <button className="small-primary" onClick={()=>onReturn(l)}>
//           <RotateCcw size={14}/> Return
//          </button>
//         }
//        </td>
//       </tr>
//      )}
//     </tbody>
//    </table>

//    {!loans.length&&
//     <div className="empty">No borrowing records to show.</div>
//    }
//   </div>
//  );
// }

// createRoot(document.getElementById("root")).render(<App/>);

import React,{useEffect,useMemo,useState} from "react";
import{createRoot}from"react-dom/client";
import axios from"axios";
import{BookOpen,LayoutDashboard,Users,Disc3,ArrowLeftRight,LogOut,Plus,Search,Trash2,RotateCcw,Library,AlertCircle,Globe,ExternalLink,FileText,Settings,Clock,Wallet,CheckCircle2,Menu,X,Sparkles,ShieldCheck}from"lucide-react";
import{BarChart,Bar,XAxis,YAxis,Tooltip,ResponsiveContainer,CartesianGrid}from"recharts";
import"./style.css";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000/api";

const api = axios.create({
  baseURL: API_URL
});

api.interceptors.request.use(c => {
  const t = localStorage.getItem("velora_token");
  if (t) c.headers.Authorization = `Bearer ${t}`;
  return c;
});

api.interceptors.request.use(c=>{
 const t=localStorage.getItem("velora_token");
 if(t)c.headers.Authorization=`Bearer ${t}`;
 return c;
});

const money=n=>`Rs. ${Number(n||0).toLocaleString("en-PK")}`;
const date=d=>d?new Date(d).toLocaleDateString():"—";
const imageFallback="https://images.unsplash.com/photo-1507842217343-583bb7270b66?w=900&q=80";

function App(){
 const [user,setUser]=useState(()=>{
  try{return JSON.parse(localStorage.getItem("velora_user"))}
  catch{return null}
 });

 const [authMode,setAuthMode]=useState("login");
 const [portal,setPortal]=useState("member");

 const [auth,setAuth]=useState({
  name:"",
  email:"",
  password:"",
  phone:"",
  staffCode:""
 });

 const [page,setPage]=useState("Dashboard");
 const [busy,setBusy]=useState(false);
 const [error,setError]=useState("");
 const [toast,setToast]=useState("");

 const [books,setBooks]=useState([]);
 const [dvds,setDvds]=useState([]);
 const [members,setMembers]=useState([]);
 const [loans,setLoans]=useState([]);
 const [payments,setPayments]=useState([]);
 const [stats,setStats]=useState({});

 const [query,setQuery]=useState("");
 const [results,setResults]=useState([]);
 const [searching,setSearching]=useState(false);
 const [searchAttempted,setSearchAttempted]=useState(false);

 const [popularResults,setPopularResults]=useState([]);
 const [popularLoading,setPopularLoading]=useState(false);

 const [modal,setModal]=useState("");
 const [edit,setEdit]=useState(null);

 const [form,setForm]=useState({
  title:"",
  author:"",
  director:"",
  isbn:"",
  category:"",
  description:"",
  image:"",
  totalCopies:1
 });

 const [issue,setIssue]=useState({
  memberId:"",
  itemType:"Book",
  itemId:"",
  dueDate:""
 });

 const [paymentForm,setPaymentForm]=useState({
  loanId:"",
  method:"Easypaisa",
  walletAccount:"",
  demoPin:""
 });

 const [paymentReceipt,setPaymentReceipt]=useState(null);
 const [mobileOpen,setMobileOpen]=useState(false);

 const staff=["Admin","Staff"].includes(user?.role);
 const member=user?.role==="Member";

 const notify=m=>{
  setToast(m);
  setTimeout(()=>setToast(""),3000);
 };

 const fail=e=>{
  setError(e.response?.data?.message||e.message||"Something went wrong.");
 };

 const clearData=()=>{
  setBooks([]);
  setDvds([]);
  setMembers([]);
  setLoans([]);
  setPayments([]);
  setStats({});
 };

 const load=async()=>{
  if(!user)return;

  try{
   const [b,d,l,s]=await Promise.all([
    api.get("/books"),
    api.get("/dvds"),
    api.get("/loans"),
    api.get("/dashboard")
   ]);

   setBooks(Array.isArray(b.data)?b.data:[]);
   setDvds(Array.isArray(d.data)?d.data:[]);
   setLoans(Array.isArray(l.data)?l.data:[]);
   setStats(s.data||{});

   if(["Admin","Staff"].includes(user.role)){
    const [m,p]=await Promise.all([
     api.get("/users"),
     api.get("/payments")
    ]);

    setMembers(Array.isArray(m.data)?m.data:[]);
    setPayments(Array.isArray(p.data)?p.data:[]);
   }else{
    setMembers([]);
    const p=await api.get("/payments");
    setPayments(Array.isArray(p.data)?p.data:[]);
   }
  }catch(e){
   fail(e);
  }
 };

 useEffect(()=>{
  if(user)load();
  else clearData();
 },[user]);

 useEffect(()=>{
  if(!user)return;

  if(!["Books","DVDs"].includes(page)||query.trim().length<2){
   setResults([]);
   setSearchAttempted(false);
   setSearching(false);
   return;
  }

  let cancelled=false;

  const timer=setTimeout(async()=>{
   setSearching(true);
   setSearchAttempted(true);

   try{
    const endpoint=page==="Books"?"google-books":"dvds";

    const response=await api.get(`/search/${endpoint}`,{
     params:{q:query.trim()}
    });

    if(!cancelled)setResults(response.data||[]);
   }catch(err){
    if(!cancelled){
     setResults([]);
     setError(err.response?.data?.message||"Online search could not be completed.");
    }
   }finally{
    if(!cancelled)setSearching(false);
   }
  },450);

  return()=>{
   cancelled=true;
   clearTimeout(timer);
  };
 },[query,page,user]);

 const logout=()=>{
  localStorage.removeItem("velora_token");
  localStorage.removeItem("velora_user");

  setUser(null);
  setPage("Dashboard");
  setQuery("");
  setResults([]);
  setError("");
  setPaymentReceipt(null);

  clearData();
 };

 useEffect(()=>{
  if(!user)return;

  api.get("/auth/me")
   .then(r=>{
    setUser(r.data.user);
    localStorage.setItem("velora_user",JSON.stringify(r.data.user));
   })
   .catch(()=>logout());
 },[]);

 const submitAuth=async e=>{
  e.preventDefault();

  setBusy(true);
  setError("");

  try{
   let r;

   if(authMode==="login"){
    r=await api.post("/auth/login",{
     email:auth.email,
     password:auth.password,
     portal
    });
   }else if(portal==="admin"){
    r=await api.post("/auth/register-staff",{
     name:auth.name,
     email:auth.email,
     password:auth.password,
     staffCode:auth.staffCode
    });
   }else{
    r=await api.post("/auth/register",{
     name:auth.name,
     email:auth.email,
     password:auth.password,
     phone:auth.phone
    });
   }

   localStorage.setItem("velora_token",r.data.token);
   localStorage.setItem("velora_user",JSON.stringify(r.data.user));

   clearData();
   setUser(r.data.user);
   setPage("Dashboard");
   setQuery("");
   setResults([]);

   setAuth({
    name:"",
    email:"",
    password:"",
    phone:"",
    staffCode:""
   });

   notify("Welcome to Velora Library.");
  }catch(e){
   fail(e);
  }finally{
   setBusy(false);
  }
 };

 const openAdd=type=>{
  setEdit(null);

  setForm({
   title:"",
   author:"",
   director:"",
   isbn:"",
   category:"",
   description:"",
   image:"",
   totalCopies:1
  });

  setModal(type);
 };

 const saveItem=async e=>{
  e.preventDefault();

  setBusy(true);
  setError("");

  try{
   const path=modal==="Book"?"books":"dvds";

   if(edit){
    await api.put(`/${path}/${edit._id}`,form);
   }else{
    await api.post(`/${path}`,form);
   }

   setModal("");
   setEdit(null);

   await load();
   notify(`${modal} saved successfully.`);
  }catch(e){
   fail(e);
  }finally{
   setBusy(false);
  }
 };

 const editItem=(item,type)=>{
  setEdit(item);
  setForm({...item});
  setModal(type);
 };

 const removeItem=async(item,type)=>{
  if(!confirm(`Delete "${item.title}"?`))return;

  try{
   await api.delete(`/${type==="Book"?"books":"dvds"}/${item._id}`);
   await load();
   notify("Item deleted.");
  }catch(e){
   fail(e);
  }
 };

 const searchExternal=async e=>{
  e?.preventDefault();

  if(query.trim().length<2)return;

  setSearching(true);
  setSearchAttempted(true);
  setError("");

  try{
   const r=await api.get(
    `/search/${page==="Books"?"google-books":"dvds"}`,
    {params:{q:query.trim()}}
   );

   setResults(r.data||[]);
  }catch(e){
   setResults([]);
   fail(e);
  }finally{
   setSearching(false);
  }
 };

 const addExternal=async item=>{
  const payload={...item,totalCopies:1};

  try{
   await api.post(page==="Books"?"/books":"/dvds",payload);
   await load();

   setResults([]);

   setPopularResults(prev=>
    prev.filter(x=>
     x.externalId!==item.externalId||
     x.title!==item.title
    )
   );

   setQuery("");
   notify("Added to your catalogue.");
  }catch(e){
   fail(e);
  }
 };

 const saveMember=async e=>{
  e.preventDefault();

  setBusy(true);

  try{
   if(edit){
    await api.patch(`/users/${edit._id}`,{
     name:form.name,
     phone:form.phone
    });
   }else{
    await api.post("/auth/register",{
     name:form.name,
     email:form.email,
     password:form.password,
     phone:form.phone
    });
   }

   setModal("");
   setEdit(null);

   await load();
   notify("Member saved successfully.");
  }catch(e){
   fail(e);
  }finally{
   setBusy(false);
  }
 };

 const changeRole=async(m,role)=>{
  try{
   await api.patch(`/users/${m._id}/role`,{role});
   await load();
   notify(`${m.name} is now ${role}.`);
  }catch(e){
   fail(e);
  }
 };

 const deleteMember=async m=>{
  if(!confirm(`Delete member ${m.name}?`))return;

  try{
   await api.delete(`/users/${m._id}`);
   await load();
   notify("Member deleted.");
  }catch(e){
   fail(e);
  }
 };

 const borrowItem=item=>{
  setIssue({
   memberId:"",
   itemType:page==="Books"?"Book":"DVD",
   itemId:item._id,
   dueDate:new Date(Date.now()+14*86400000).toISOString().slice(0,10)
  });

  setModal("Issue");
 };

 const issueItem=async e=>{
  e.preventDefault();

  setBusy(true);
  setError("");

  try{
   const payload=staff
    ?issue
    :{
      itemType:issue.itemType,
      itemId:issue.itemId,
      dueDate:issue.dueDate
     };

   await api.post("/loans",payload);

   setModal("");

   setIssue({
    memberId:"",
    itemType:"Book",
    itemId:"",
    dueDate:""
   });

   await load();

   notify(member?"Item borrowed successfully.":"Item issued successfully.");
  }catch(e){
   fail(e);
  }finally{
   setBusy(false);
  }
 };

 const returnItem=async l=>{
  try{
   const r=await api.patch(`/loans/${l._id}/return`);

   await load();
   notify(`Returned. Fine: ${money(r.data.fine)}`);
  }catch(e){
   fail(e);
  }
 };

 const fineAmount=l=>{
  const lateDays=
   l.status==="Issued"&&new Date(l.dueDate)<new Date()
    ?Math.ceil((Date.now()-new Date(l.dueDate).getTime())/86400000)
    :0;

  return Math.max(Number(l.fine||0),lateDays*50);
 };

 const submitPayment=async e=>{
  e.preventDefault();

  if(busy)return;

  if(!paymentForm.loanId||!paymentForm.walletAccount||paymentForm.demoPin!=="1234"){
   setError("Please enter your wallet number and correct demo PIN (1234).");
   return;
  }

  const loan=loans.find(
   l=>String(l._id)===String(paymentForm.loanId)
  );

  if(!loan){
   setError("Loan record not found. Please refresh and try again.");
   return;
  }

  const amount=fineAmount(loan);

  const transactionRef=`VLR-${Date.now()}-${Math.floor(1000+Math.random()*9000)}`;

  setBusy(true);
  setError("");

  try{
   const payload={
    ...paymentForm,
    transactionRef,
    amount
   };

   const response=await api.post("/payments",payload);

   const savedPayment=
    response.data?.receipt||
    response.data?.payment||
    response.data||
    {};

   const receipt={
    amount:savedPayment.amount??amount,
    method:savedPayment.method||paymentForm.method,
    walletAccount:savedPayment.walletAccount||paymentForm.walletAccount,
    transactionRef:savedPayment.transactionRef||transactionRef,
    createdAt:savedPayment.createdAt||new Date().toISOString()
   };

   setPaymentReceipt(receipt);
   setModal("");

   setPaymentForm({
    loanId:"",
    method:"Easypaisa",
    walletAccount:"",
    demoPin:""
   });

   await load();
   notify("Demo payment successful.");
  }catch(e){
   setError(
    e.response?.data?.message||
    "Payment could not be processed. Please check the server payment route."
   );
  }finally{
   setBusy(false);
  }
 };

 const verifyPayment=async(p,status)=>{
  try{
   await api.patch(`/payments/${p._id}/verify`,{status});
   await load();
   notify(`Payment ${status.toLowerCase()}.`);
  }catch(e){
   fail(e);
  }
 };

 const nav=[
  ["Dashboard",LayoutDashboard],
  ["Books",BookOpen],
  ["DVDs",Disc3],
  ["Members",Users],
  ["My Member Portal",Users],
  ["Issue & Return",ArrowLeftRight],
  ["Overdue Books",Clock],
  ["Fines & Payments",Wallet],
  ["Borrowing History",FileText],
  ["Settings",Settings]
 ];

 const visibleNav=staff
  ?nav.filter(([n])=>n!=="My Member Portal")
  :nav.filter(([n])=>[
    "Dashboard",
    "Books",
    "DVDs",
    "My Member Portal",
    "Borrowing History",
    "Fines & Payments",
    "Settings"
   ].includes(n));

 const list=page==="Books"?books:dvds;

 const filtered=list.filter(x=>
  (x.title+" "+(x.author||x.director||"")+" "+(x.category||""))
   .toLowerCase()
   .includes(query.toLowerCase())
 );

 const myLoans=loans.filter(l=>{
  if(!member)return true;

  const loanMember=l.member?._id||l.member;

  return String(loanMember)===String(user?.id||user?._id);
 });

 const overdue=myLoans.filter(
  l=>l.status==="Issued"&&new Date(l.dueDate)<new Date()
 );

 const active=myLoans.filter(l=>l.status==="Issued");
 const returned=myLoans.filter(l=>l.status==="Returned");

 const unpaidFines=myLoans.filter(l=>
  l.finePaid!==true&&fineAmount(l)>0
 );

 const selectedPaymentLoan=myLoans.find(
  l=>String(l._id)===String(paymentForm.loanId)
 );

 const chart=staff
  ?[
    {name:"Books",count:stats.books||0},
    {name:"DVDs",count:stats.dvds||0},
    {name:"Members",count:stats.members||0},
    {name:"Active loans",count:stats.activeLoans||0}
   ]
  :[
    {name:"Books",count:stats.books||0},
    {name:"DVDs",count:stats.dvds||0},
    {name:"Borrowed",count:stats.borrowed||myLoans.length},
    {name:"Active",count:stats.active||active.length},
    {name:"Overdue",count:stats.overdue||overdue.length}
   ];

 useEffect(()=>{
  if(!user||!["Books","DVDs"].includes(page)){
    setPopularLoading(false);
    return;
  }

  let cancelled=false;
  const cacheKey=`velora_popular_${page}`;

  const loadPopular=async()=>{
    setPopularLoading(true);
    setPopularResults([]);

    try{
      const cached=sessionStorage.getItem(cacheKey);

      if(cached){
        const cachedResults=JSON.parse(cached);

        if(Array.isArray(cachedResults)&&cachedResults.length>0){
          if(!cancelled){
            setPopularResults(cachedResults);
            setPopularLoading(false);
          }
          return;
        }
      }

      const endpoint=page==="Books"?"google-books":"dvds";

      const searches=page==="Books"
         ?["popular books"]
        :["popular movies and TV shows"];

      let data=[];

      for(const searchTerm of searches){
        const response=await api.get(`/search/${endpoint}`,{
          params:{q:searchTerm},
          timeout:25000
        });

        if(Array.isArray(response.data)&&response.data.length){
          data=response.data;
          break;
        }
      }

      if(!cancelled){
        setPopularResults(data);

        if(data.length){
          sessionStorage.setItem(cacheKey,JSON.stringify(data));
        }
      }
    }catch(error){
      if(!cancelled){
        setPopularResults([]);
        console.error("Popular suggestions error:",error);
      }
    }finally{
      if(!cancelled)setPopularLoading(false);
    }
  };

  loadPopular();

  return()=>{
    cancelled=true;
  };
 },[page,user]);

 const card=(label,value,Icon,sub)=>
  <div className="stat-card hover-float">
   <div className="stat-icon"><Icon size={20}/></div>
   <span>{label}</span>
   <strong>{value??0}</strong>
   <small>{sub}</small>
  </div>;

 // MOBILE RESPONSIVE TABLE: BOOKS AND DVDS
 const itemTable=(items,type)=>
  <div className="table-wrap">
   <table>
    <thead>
     <tr>
      <th>Title</th>
      <th>{type==="Book"?"Author / ISBN":"Director"}</th>
      <th>Category</th>
      <th>Copies</th>
      <th>Availability</th>
      {staff&&<th>Actions</th>}
      {member&&<>
       <th>Action</th>
       <th>Delete</th>
      </>}
     </tr>
    </thead>

    <tbody>
     {items.map(x=>
      <tr key={x._id}>
       <td data-label="Title">
        <div className="item-cell">
         {x.image
          ?<img src={x.image} onError={e=>e.currentTarget.src=imageFallback}/>
          :<div className="mini-cover"><BookOpen size={18}/></div>
         }

         <div>
          <b>{x.title}</b>
          <small>{x.description?.slice(0,70)}</small>
         </div>
        </div>
       </td>

       <td data-label={type==="Book"?"Author / ISBN":"Director"}>
        {type==="Book"
         ?`${x.author||"—"}${x.isbn?` · ${x.isbn}`:""}`
         :x.director||"—"
        }
       </td>

       <td data-label="Category">{x.category||"General"}</td>
       <td data-label="Copies">{x.totalCopies}</td>

       <td data-label="Availability">
        <span className={x.availableCopies>0?"pill good":"pill warn"}>
         {x.availableCopies} available
        </span>
       </td>

       {staff&&
        <td data-label="Actions">
         <button
          className="icon-btn"
          onClick={()=>editItem(x,type)}
          title="Edit"
         >
          <Settings size={16}/>
         </button>

         <button
          className="icon-btn danger"
          onClick={()=>removeItem(x,type)}
          title="Delete"
         >
          <Trash2 size={16}/>
         </button>
        </td>
       }

       {member&&<>
        <td data-label="Action">
         {x.availableCopies>0
          ?<button
            className="small-primary"
            onClick={()=>borrowItem(x)}
           >
            Borrow
           </button>
          :<span className="pill warn">Unavailable</span>
         }
        </td>

        <td data-label="Delete">
         <button
          type="button"
          className="icon-btn danger"
          onClick={()=>removeItem(x,type)}
          title="Delete from my catalogue"
          aria-label="Delete from my catalogue"
         >
          <Trash2 size={17}/>
         </button>
        </td>
       </>}
      </tr>
     )}
    </tbody>
   </table>

   {!items.length&&
    <div className="empty">
     No {type.toLowerCase()} found yet.
     {member
      ?"Add a title to start your personal catalogue."
      :"Try another search or add a title."
     }
    </div>
   }
  </div>;

 if(!user)return(
  <div className="auth-screen">
   <div className="auth-art">
    <div className="auth-brand"><Library/> VELORA</div>

    <div className="auth-copy">
     <span>THE ART OF DISCOVERY</span>
     <h1>Every story<br/>finds its place.</h1>
     <p>A thoughtful space for curious minds, timeless stories and new discoveries.</p>
    </div>

    <div className="auth-image">
     <img src="https://images.unsplash.com/photo-1507842217343-583bb7270b66?w=1000&q=85"/>
    </div>
   </div>

   <form className="auth-panel" onSubmit={submitAuth}>
    <div className="eyebrow">WELCOME TO VELORA</div>

    <div className="portal-tabs">
     <button
      type="button"
      className={portal==="member"?"active":""}
      onClick={()=>{
       setPortal("member");
       setAuthMode("login");
       setError("");
       setAuth({
        name:"",
        email:"",
        password:"",
        phone:"",
        staffCode:""
       });
      }}
     >
      Member Login
     </button>

     <button
      type="button"
      className={portal==="admin"?"active":""}
      onClick={()=>{
       setPortal("admin");
       setAuthMode("login");
       setError("");
       setAuth({
        name:"",
        email:"",
        password:"",
        phone:"",
        staffCode:""
       });
      }}
     >
      Admin / Staff Login
     </button>
    </div>

    <h2>
     {portal==="admin"
      ?authMode==="login"
       ?"Admin / Staff sign in"
       :"Create Staff account"
      :authMode==="login"
       ?"Welcome back"
       :"Create your account"
     }
    </h2>

    <p>
     {portal==="admin"
      ?authMode==="login"
       ?"Sign in with your Admin or Staff account."
       :"Register as Staff using the shared Staff registration code."
      :"Sign in to continue your library journey."
     }
    </p>

    {authMode==="register"&&portal==="member"&&<>
     <label>
      Full name
      <input
       required
       value={auth.name}
       onChange={e=>setAuth({...auth,name:e.target.value})}
       placeholder="Your name"
      />
     </label>

     <label>
      Phone
      <input
       value={auth.phone}
       onChange={e=>setAuth({...auth,phone:e.target.value})}
       placeholder="Phone number"
      />
     </label>
    </>}

    {authMode==="register"&&portal==="admin"&&<>
     <label>
      Staff full name
      <input
       required
       value={auth.name}
       onChange={e=>setAuth({...auth,name:e.target.value})}
       placeholder="Staff name"
      />
     </label>

     <label>
      Shared Staff registration code
      <input
       required
       type="password"
       value={auth.staffCode}
       onChange={e=>setAuth({...auth,staffCode:e.target.value})}
       placeholder="Enter shared Staff code"
      />
     </label>
    </>}

    <label>
     Email address
     <input
      required
      type="email"
      value={auth.email}
      onChange={e=>setAuth({...auth,email:e.target.value})}
      placeholder="you@example.com"
     />
    </label>

    <label>
     Password
     <input
      required
      minLength="6"
      type="password"
      value={auth.password}
      onChange={e=>setAuth({...auth,password:e.target.value})}
      placeholder="At least 6 characters"
     />
    </label>

    {error&&<div className="error">{error}</div>}

    <button className="primary-btn full" disabled={busy}>
     {busy
      ?"Please wait…"
      :authMode==="login"
       ?"Sign in"
       :portal==="admin"
        ?"Create Staff account"
        :"Create account"
     }
     <span>→</span>
    </button>

    <div className="switch-auth">
     {authMode==="login"
      ?"Don't have an account?"
      :"Already have an account?"
     }

     <button
      type="button"
      onClick={()=>{
       setAuthMode(authMode==="login"?"register":"login");
       setError("");
      }}
     >
      {authMode==="login"?"Create account":"Sign in"}
     </button>
    </div>

    <small className="auth-note">
     {portal==="admin"
      ?authMode==="register"
       ?"Staff accounts require the shared registration code. Admin accounts are created by the library owner."
       :"Sign in with your Admin or Staff account."
      :"New registrations are always Member accounts."
     }
    </small>
   </form>
  </div>
 );

 return(
  <div className="app-shell">
   <header className="topbar">
    <button
     className="mobile-menu"
     onClick={()=>setMobileOpen(!mobileOpen)}
    >
     {mobileOpen?<X/>:<Menu/>}
    </button>

    <div className="brand">
     <span className="brand-mark"><Library size={20}/></span>
     <b>VELORA</b>
     <small>LIBRARY</small>
    </div>

    <nav className={mobileOpen?"topnav open":"topnav"}>
     {visibleNav.map(([n,I])=>
      <button
       key={n}
       className={page===n?"nav-link active":"nav-link"}
       onClick={()=>{
        setPage(n);
        setMobileOpen(false);
        setQuery("");
        setResults([]);
        setError("");
       }}
      >
       <I size={16}/>
       {n}
      </button>
     )}
    </nav>

    <div className="top-user">
     <div className="avatar">{user.name?.[0]?.toUpperCase()}</div>

     <div>
      <b>{user.name}</b>
      <small>{user.role}</small>
     </div>

     <button
      className="icon-btn"
      onClick={logout}
      title="Sign out"
     >
      <LogOut size={17}/>
     </button>
    </div>
   </header>

   <main className="main-content">
    <div className="welcome-row">
     <div>
      <div className="eyebrow">YOUR PERSONAL LIBRARY SPACE</div>

      <h1>
       {page==="Dashboard"
        ?staff
         ?"A better way to manage your library."
         :"Your reading journey, in one place."
        :page
       }
      </h1>

      <p>
       {page==="Dashboard"
        ?"Discover, organize and keep every story within reach."
        :`Explore and manage your ${page.toLowerCase()} with ease.`
       }
      </p>
     </div>

     {((staff&&["Books","DVDs","Members"].includes(page))||
       (member&&["Books","DVDs"].includes(page)))&&
      <button
       className="primary-btn"
       onClick={()=>
        page==="Members"
         ?openAdd("Member")
         :openAdd(page==="DVDs"?"DVD":"Book")
       }
      >
       <Plus size={17}/>
       {page==="Members"
        ?"Add member"
        :page==="DVDs"
         ?"Add DVD"
         :"Add book"
       }
      </button>
     }
    </div>

    {error&&
     <div className="error banner">
      <AlertCircle size={17}/>
      {error}
      <button onClick={()=>setError("")}>×</button>
     </div>
    }

    {page==="Dashboard"&&<>
     <section className="hero-banner">
      <div>
       <span>CURATED FOR YOUR NEXT CHAPTER</span>
       <h2>Make room for<br/><i>new discoveries.</i></h2>
       <p>
        One beautiful place to care for your collection and the people who love it.
       </p>
       <button onClick={()=>setPage("Books")}>
        Explore collection <span>↗</span>
       </button>
      </div>

      <div className="hero-photo">
       <img src="https://images.unsplash.com/photo-1521587760476-6c12a4b040da?w=1100&q=85"/>
      </div>
     </section>

     <section className="stats-grid">
      {staff?<>
       {card("Books in collection",stats.books,BookOpen,"Across your catalogue")}
       {card("DVD titles",stats.dvds,Disc3,"Films and series")}
       {card("Library members",stats.members,Users,"Registered members")}
       {card("Active loans",stats.activeLoans,ArrowLeftRight,"Currently borrowed")}
      </>:<>
       {card("Books in your catalogue",stats.books,BookOpen,"Your personal books")}
       {card("DVD titles",stats.dvds,Disc3,"Your personal DVDs")}
       {card("Currently borrowed",stats.active??active.length,ArrowLeftRight,"Items not yet returned")}
       {card("Overdue items",stats.overdue??overdue.length,Clock,"Please return soon")}
      </>}
     </section>

     <section className="dashboard-grid">
      <div className="panel">
       <div className="panel-head">
        <div>
         <span className="eyebrow">
          {staff?"COLLECTION OVERVIEW":"YOUR COLLECTION OVERVIEW"}
         </span>
         <h3>Your library at a glance</h3>
        </div>

        {staff&&
         <button className="text-btn" onClick={()=>setPage("Reports")}>
          View reports ↗
         </button>
        }
       </div>

       <div className="chart-box">
        <ResponsiveContainer width="100%" height="100%">
         <BarChart data={chart}>
          <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#eee5e1"/>
          <XAxis dataKey="name" axisLine={false} tickLine={false}/>
          <YAxis allowDecimals={false} axisLine={false} tickLine={false}/>
          <Tooltip/>
          <Bar dataKey="count" fill="#873d50" radius={[7,7,0,0]}/>
         </BarChart>
        </ResponsiveContainer>
       </div>
      </div>

      <div className="panel quote-panel">
       <Sparkles size={23}/>
       <span className="eyebrow">A LITTLE LIBRARY WISDOM</span>
       <h3>“A room without books is like a body without a soul.”</h3>
       <small>— Marcus Tullius Cicero</small>
       <img src="https://images.unsplash.com/photo-1519682337058-a94d519337bc?w=500&q=80"/>
      </div>
     </section>
    </>}

    {["Books","DVDs"].includes(page)&&<>
     <div className="search-row">
      <div className="searchbox">
       <Search size={18}/>
       <input
        value={query}
        onChange={e=>setQuery(e.target.value)}
        placeholder={`Search ${page.toLowerCase()} in your catalogue…`}
       />
      </div>

      <button className="outline-btn" onClick={searchExternal}>
       <Globe size={16}/>
       Search {page==="Books"?"Google Books":"online titles"}
      </button>
     </div>

     {query.trim().length<2&&
      <section className="panel results-panel">
       <div className="panel-head">
        <div>
         <span className="eyebrow">
          {page==="Books"?"READER FAVOURITES":"POPULAR ENTERTAINMENT"}
         </span>
         <h3>{page==="Books"?"Popular Reads":"Popular Movies & Shows"}</h3>
         <p>
          {page==="Books"
           ?"Discover popular books for your next read."
           :"Explore popular movies and shows for your collection."
          }
         </p>
        </div>
        <span className="pill good">Suggested</span>
       </div>

       {popularLoading&&
        <div className="search-status">Finding popular suggestions…</div>
       }

       {!popularLoading&&popularResults.length>0&&
        <div className="result-grid">
         {popularResults.slice(0,8).map((r,i)=>
          <div className="result-card" key={r.externalId||r.title||i}>
           {r.image
            ?<img src={r.image} onError={e=>e.currentTarget.src=imageFallback}/>
            :<div className="result-placeholder"><BookOpen/></div>
           }
           <b>{r.title}</b>
           <small>{r.author||r.category||"Popular selection"}</small>
           <button className="small-primary" onClick={()=>addExternal(r)}>
            ＋ Add to library
           </button>
          </div>
         )}
        </div>
       }

       {!popularLoading&&popularResults.length===0&&
        <div className="empty">Popular suggestions are temporarily unavailable.</div>
       }
      </section>
     }

     {query.trim().length>=2&&
      <section className="panel results-panel">
       <div className="panel-head">
        <div>
         <span className="eyebrow">ONLINE CATALOGUE</span>
         <h3>{searching?"Searching…":"Search suggestions"}</h3>
        </div>

        <button
         className="text-btn"
         onClick={()=>{
          setResults([]);
          setQuery("");
          setSearchAttempted(false);
         }}
        >
         Clear
        </button>
       </div>

       {searching&&
        <div className="search-status">
         Finding matching {page.toLowerCase()}…
        </div>
       }

       {!searching&&results.length>0&&
        <div className="result-grid">
         {results.map((r,i)=>
          <div className="result-card" key={r.externalId||i}>
           {r.image
            ?<img src={r.image} onError={e=>e.currentTarget.src=imageFallback}/>
            :<div className="result-placeholder"><BookOpen/></div>
           }

           <b>{r.title}</b>
           <small>{r.author||r.category||"Title"}</small>

           <button className="small-primary" onClick={()=>addExternal(r)}>
            ＋ Add to library
           </button>
          </div>
         )}
        </div>
       }

       {!searching&&searchAttempted&&results.length===0&&
        <div className="empty">
         No online matches found. Try another title or spelling.
        </div>
       }
      </section>
     }

     {itemTable(filtered,page==="Books"?"Book":"DVD")}
    </>}

    {page==="My Member Portal"&&
     <div className="stack">
      <section className="member-hero">
       <div>
        <span className="eyebrow">WELCOME TO YOUR LIBRARY</span>
        <h2>Your personal reading space.</h2>
        <p>Keep track of your books, borrowing activity and library journey.</p>
       </div>
       <img
        src="https://images.unsplash.com/photo-1507842217343-583bb7270b66?w=500&q=80"
        alt="Beautiful library bookshelf"
       />
      </section>

      <section className="stats-grid">
       {card("Total borrowed",myLoans.length,BookOpen,"All borrowing records")}
       {card("Currently borrowed",active.length,ArrowLeftRight,"Items not yet returned")}
       {card("Overdue items",overdue.length,Clock,"Please return soon")}
       {card("Returned items",returned.length,CheckCircle2,"Completed loans")}
      </section>

      <div className="panel">
       <div className="panel-head">
        <div>
         <span className="eyebrow">YOUR ACCOUNT</span>
         <h3>Member profile</h3>
        </div>
        <span className="pill good">Member account</span>
       </div>

       <div className="member-profile-grid">
        <div><small>Full name</small><b>{user.name}</b></div>
        <div><small>Email address</small><b>{user.email}</b></div>
        <div><small>Member ID</small><b>{user.memberCode||"—"}</b></div>
        <div><small>Phone</small><b>{user.phone||"Not added"}</b></div>
       </div>
      </div>

      <div className="panel">
       <div className="panel-head">
        <div>
         <span className="eyebrow">YOUR BORROWING RECORD</span>
         <h3>Books & DVDs you have borrowed</h3>
        </div>
       </div>

       <LoanTable loans={myLoans} staff={false}/>
      </div>
     </div>
    }

    {page==="Members"&&
     <div className="panel">
      {staff?
       <div className="table-wrap">
        <table>
         <thead>
          <tr>
           <th>Member</th>
           <th>Email</th>
           <th>Phone</th>
           <th>Member ID</th>
           <th>Role</th>
           <th>Actions</th>
          </tr>
         </thead>

         <tbody>
          {members.map(m=>
           <tr key={m._id}>
            <td data-label="Member"><b>{m.name}</b></td>
            <td data-label="Email">{m.email}</td>
            <td data-label="Phone">{m.phone||"—"}</td>
            <td data-label="Member ID">{m.memberCode||"—"}</td>

            <td data-label="Role">
             {user.role==="Admin"&&m.role!=="Admin"?
              <select
               className="role-select"
               value={m.role}
               onChange={e=>changeRole(m,e.target.value)}
              >
               <option>Member</option>
               <option>Staff</option>
              </select>
              :<span className="pill">{m.role}</span>
             }
            </td>

            <td data-label="Actions">
             <button
              className="icon-btn"
              onClick={()=>{
               setEdit(m);
               setForm({
                name:m.name,
                phone:m.phone||"",
                email:m.email
               });
               setModal("Member");
              }}
             >
              <Settings size={16}/>
             </button>

             {user.role==="Admin"&&
              <button className="icon-btn danger" onClick={()=>deleteMember(m)}>
               <Trash2 size={16}/>
              </button>
             }
            </td>
           </tr>
          )}
         </tbody>
        </table>
       </div>
       :<div className="empty">Member management is available to staff.</div>
      }
     </div>
    }

    {page==="Issue & Return"&&
     <div className="panel">
      <div className="panel-head">
       <h3>Currently issued items</h3>

       {staff&&
        <button
         className="primary-btn"
         onClick={()=>{
          setIssue({
           memberId:"",
           itemType:"Book",
           itemId:"",
           dueDate:new Date(Date.now()+14*86400000).toISOString().slice(0,10)
          });
          setModal("Issue");
         }}
        >
         <Plus size={16}/> Issue item
        </button>
       }
      </div>

      <LoanTable loans={active} staff={staff} onReturn={returnItem}/>
     </div>
    }

    {page==="Overdue Books"&&
     <div className="panel">
      <div className="panel-head">
       <h3>Overdue items</h3>
       <span className="pill warn">{overdue.length} overdue</span>
      </div>

      <LoanTable loans={overdue} staff={staff} onReturn={returnItem}/>
     </div>
    }

    {page==="Borrowing History"&&
     <div className="panel">
      <section className="member-hero">
       <div>
        <span className="eyebrow">YOUR READING JOURNEY</span>
        <h2>Every book has a story.</h2>
        <p>Look back at the books and DVDs you have borrowed and returned.</p>
       </div>
       <img
        src="https://images.unsplash.com/photo-1495446815901-a7297e633e8d?w=500&q=80"
        alt="Books and reading history"
       />
      </section>

      <div className="panel-head">
       <h3>{staff?"All borrowing records":"Your borrowing history"}</h3>
      </div>

      <LoanTable loans={myLoans} staff={staff} onReturn={returnItem}/>
     </div>
    }

    {page==="Fines & Payments"&&
     <div className="stack">
      <section className="member-hero">
       <div>
        <span className="eyebrow">PAYMENT CENTRE</span>
        <h2>Stay on top of your payments.</h2>
        <p>Review outstanding fines and keep your library account up to date.</p>
       </div>
       <img
        src="https://images.unsplash.com/photo-1554224155-6726b3ff858f?w=500&q=80"
        alt="Payment and finance documents"
       />
      </section>

      <div className="panel">
       <div className="panel-head">
        <div>
         <span className="eyebrow">OUTSTANDING FINES</span>
         <h3>Fine & payment centre</h3>
        </div>
       </div>

       <div className="fine-list">
        {unpaidFines.map(l=>
         <div className="fine-row" key={l._id}>
          <div>
           <b>{l.itemTitle}</b>
           <small>{l.member?.name||user.name} · Due {date(l.dueDate)}</small>
          </div>

          <strong>{money(fineAmount(l))}</strong>

          {member&&
           <button
            className="small-primary"
            onClick={()=>{
             setPaymentForm({
              loanId:l._id,
              method:"Easypaisa",
              walletAccount:"",
              demoPin:""
             });
             setModal("Payment");
            }}
           >
            Pay fine
           </button>
          }
         </div>
        )}

        {!unpaidFines.length&&
         <div className="empty">You have no outstanding fines.</div>
        }
       </div>
      </div>

      <div className="panel">
       <div className="panel-head">
        <h3>Payment history</h3>
        <span className="pill">{payments.length} records</span>
       </div>

       <div className="table-wrap">
        <table>
         <thead>
          <tr>
           <th>Method</th>
           <th>Wallet account</th>
           <th>Transaction ID</th>
           <th>Amount</th>
           <th>Status</th>
           {staff&&<th>Verify</th>}
          </tr>
         </thead>

         <tbody>
          {payments.map(p=>
           <tr key={p._id}>
            <td data-label="Method">{p.method}</td>
            <td data-label="Wallet account">{p.walletAccount||"—"}</td>
            <td data-label="Transaction ID">{p.transactionRef}</td>
            <td data-label="Amount">{money(p.amount)}</td>

            <td data-label="Status">
             <span className={`pill ${p.status==="Verified"?"good":p.status==="Rejected"?"warn":""}`}>
              {p.status==="Verified"?"Successful":p.status}
             </span>
            </td>

            {staff&&
             <td data-label="Verify">
              {p.status==="Pending"&&<>
               <button className="small-primary" onClick={()=>verifyPayment(p,"Verified")}>
                Verify
               </button>
               {" "}
               <button className="small-danger" onClick={()=>verifyPayment(p,"Rejected")}>
                Reject
               </button>
              </>}
             </td>
            }
           </tr>
          )}
         </tbody>
        </table>

        {!payments.length&&
         <div className="empty">No payment records yet.</div>
        }
       </div>

       {/* <p className="notice">
        Demo payment mode: this screen simulates a wallet payment and creates a receipt.
        No real money is transferred and no real wallet PIN or OTP is requested.
       </p> */}
      </div>
     </div>
    }

    {page==="Reports"&&staff&&
     <div className="stats-grid">
      {card("Books",stats.books,BookOpen,"Catalogue")}
      {card("DVDs",stats.dvds,Disc3,"Catalogue")}
      {card("Overdue",stats.overdueLoans,AlertCircle,"Needs attention")}
      {card("Pending payments",stats.pendingPayments,Wallet,"Awaiting review")}
     </div>
    }

    {page==="Settings"&&
     <div className="settings-grid">
      <div className="panel">
       <ShieldCheck size={24}/>
       <h3>Account & access</h3>
       <p>{user.name} · {user.email}</p>
       <span className="pill">{user.role}</span>
       {/* <p className="muted">
        Your account is protected with token-based authentication.
       </p> */}
      </div>

      <div className="panel">
       <Settings size={24}/>
       <h3>Library preferences</h3>
       <p>Fine rate: {money(50)} per overdue day .</p>
       {/* <p className="muted">
        Change FINE_PER_DAY in server/.env and restart the API to adjust it.
       </p> */}
      </div>
     </div>
    }
   </main>

   {modal&&
    <div
     className="modal-backdrop"
     onMouseDown={e=>{
      if(e.target===e.currentTarget)setModal("");
     }}
    >
     <form
      className="modal"
      onSubmit={
       modal==="Book"||modal==="DVD"
        ?saveItem
        :modal==="Member"
         ?saveMember
         :modal==="Issue"
          ?issueItem
          :submitPayment
      }
     >
      <div className="modal-head">
       <div>
        <span className="eyebrow">VELORA LIBRARY</span>
        <h3>
         {edit?"Edit":"Add"}{" "}
         {modal==="Book"
          ?"book"
          :modal==="DVD"
           ?"DVD"
           :modal==="Member"
            ?"member"
            :modal==="Issue"
             ?"issue details"
             :"demo payment"
         }
        </h3>
       </div>

       <button type="button" className="icon-btn" onClick={()=>setModal("")}>
        <X/>
       </button>
      </div>

      {["Book","DVD"].includes(modal)&&<>
       <label>
        Title
        <input
         required
         value={form.title||""}
         onChange={e=>setForm({...form,title:e.target.value})}
        />
       </label>

       {modal==="Book"?
        <>
         <label>
          Author
          <input
           value={form.author||""}
           onChange={e=>setForm({...form,author:e.target.value})}
          />
         </label>

         <label>
          ISBN (optional)
          <input
           value={form.isbn||""}
           onChange={e=>setForm({...form,isbn:e.target.value})}
          />
         </label>
        </>
        :
        <label>
         Director
         <input
          value={form.director||""}
          onChange={e=>setForm({...form,director:e.target.value})}
         />
        </label>
       }

       <label>
        Category
        <input
         value={form.category||""}
         onChange={e=>setForm({...form,category:e.target.value})}
        />
       </label>

       <label>
        Total copies
        <input
         required
         min="1"
         type="number"
         value={form.totalCopies??1}
         onChange={e=>setForm({...form,totalCopies:e.target.value})}
        />
       </label>

       <label>
        Description
        <textarea
         value={form.description||""}
         onChange={e=>setForm({...form,description:e.target.value})}
        />
       </label>

       <label>
        Cover image URL (optional)
        <input
         value={form.image||""}
         onChange={e=>setForm({...form,image:e.target.value})}
        />
       </label>
      </>}

      {modal==="Member"&&<>
       <label>
        Full name
        <input
         required
         value={form.name||""}
         onChange={e=>setForm({...form,name:e.target.value})}
        />
       </label>

       {!edit&&<>
        <label>
         Email
         <input
          required
          type="email"
          value={form.email||""}
          onChange={e=>setForm({...form,email:e.target.value})}
         />
        </label>

        <label>
         Temporary password
         <input
          required
          minLength="6"
          type="password"
          value={form.password||""}
          onChange={e=>setForm({...form,password:e.target.value})}
         />
        </label>
       </>}

       <label>
        Phone
        <input
         value={form.phone||""}
         onChange={e=>setForm({...form,phone:e.target.value})}
        />
       </label>
      </>}

      {modal==="Issue"&&<>
       {staff?
        <>
         <label>
          Member
          <select
           required
           value={issue.memberId}
           onChange={e=>setIssue({...issue,memberId:e.target.value})}
          >
           <option value="">Select member</option>
           {members.filter(m=>m.role==="Member").map(m=>
            <option key={m._id} value={m._id}>
             {m.name} — {m.memberCode}
            </option>
           )}
          </select>
         </label>

         <label>
          Item type
          <select
           value={issue.itemType}
           onChange={e=>setIssue({...issue,itemType:e.target.value,itemId:""})}
          >
           <option>Book</option>
           <option>DVD</option>
          </select>
         </label>

         <label>
          Available item
          <select
           required
           value={issue.itemId}
           onChange={e=>setIssue({...issue,itemId:e.target.value})}
          >
           <option value="">Select item</option>
           {(issue.itemType==="Book"?books:dvds)
            .filter(x=>x.availableCopies>0)
            .map(x=>
             <option key={x._id} value={x._id}>
              {x.title} ({x.availableCopies} available)
             </option>
            )
           }
          </select>
         </label>
        </>
        :
        <div className="payment-instructions">
         <b>Borrowing item</b>
         <p>{issue.itemType} selected from your personal catalogue.</p>
         <p>You are borrowing this item using your Member account.</p>
        </div>
       }

       <label>
        Due date
        <input
         required
         type="date"
         min={new Date(Date.now()+86400000).toISOString().slice(0,10)}
         value={issue.dueDate}
         onChange={e=>setIssue({...issue,dueDate:e.target.value})}
        />
       </label>
      </>}

      {modal==="Payment"&&<>
       <div className="payment-instructions">
        <b>Secure demo wallet checkout</b>
        <p>
         Select a wallet, enter the account number and use the demo PIN to
         simulate confirmation. This does not connect to a real wallet.
        </p>
       </div>

       <div className="payment-amount-card">
        <span>Fine amount to pay</span>
        <strong>{money(selectedPaymentLoan?fineAmount(selectedPaymentLoan):0)}</strong>
       </div>

       <label>
        Payment method
        <select
         required
         value={paymentForm.method}
         onChange={e=>setPaymentForm({...paymentForm,method:e.target.value})}
        >
         <option value="Easypaisa">Easypaisa</option>
         <option value="JazzCash">JazzCash</option>
        </select>
       </label>

       <label>
        Wallet account number
        <input
         required
         type="tel"
         inputMode="numeric"
         autoComplete="off"
         value={paymentForm.walletAccount}
         onChange={e=>setPaymentForm({...paymentForm,walletAccount:e.target.value})}
         placeholder="03XXXXXXXXX"
        />
       </label>

       <label>
        Demo PIN
        <input
         required
         type="password"
         inputMode="numeric"
         maxLength="4"
         autoComplete="off"
         value={paymentForm.demoPin}
         onChange={e=>setPaymentForm({...paymentForm,demoPin:e.target.value.replace(/\D/g,"").slice(0,4)})}
         placeholder="Enter 4-digit demo PIN"
        />
       </label>

       <small className="muted">
        Demo PIN is 1234. Never enter your real Easypaisa or JazzCash PIN or OTP.
        No money will be transferred.
       </small>
      </>}

      <div className="modal-actions">
       <button type="button" className="outline-btn" onClick={()=>setModal("")}>
        Cancel
       </button>

       <button
        type="submit"
        className="primary-btn"
        disabled={busy}
       >
        {busy
         ?"Processing..."
         :modal==="Issue"
          ?member?"Confirm borrow":"Confirm issue"
          :modal==="Payment"
           ?"Confirm Payment"
           :edit
            ?"Save changes"
            :"Save"
        }
       </button>
      </div>
     </form>
    </div>
   }

   {paymentReceipt&&
    <div className="payment-receipt-overlay">
     <div className="payment-receipt-card">
      <div className="receipt-success-icon">
       <CheckCircle2 size={48}/>
      </div>

      <span className="eyebrow">VELORA LIBRARY RECEIPT</span>
      <h2>Payment Successful!</h2>
      <p className="receipt-subtitle">Your demo payment has been completed.</p>

      <strong className="receipt-amount">
       {money(paymentReceipt.amount)}
      </strong>

      <div className="receipt-details">
       <div><span>Payment method</span><b>{paymentReceipt.method}</b></div>
       <div><span>Wallet account</span><b>{paymentReceipt.walletAccount||"—"}</b></div>
       <div><span>Transaction ID</span><b>{paymentReceipt.transactionRef}</b></div>
       <div><span>Date & time</span><b>{new Date(paymentReceipt.createdAt||Date.now()).toLocaleString()}</b></div>
       <div><span>Status</span><b className="receipt-status">Successful</b></div>
      </div>

      <p className="receipt-disclaimer">
       Demo receipt only. No real money was transferred and no real wallet PIN was used.
      </p>

      <button
       className="primary-btn full"
       onClick={()=>{
        setPaymentReceipt(null);
        setPage("Fines & Payments");
       }}
      >
       Done
      </button>
     </div>
    </div>
   }

   {toast&&
    <div className="toast">
     <CheckCircle2 size={18}/>
     {toast}
    </div>
   }
  </div>
 );
}

function LoanTable({loans,staff,onReturn}){
 return(
  <div className="table-wrap">
   <table>
    <thead>
     <tr>
      <th>Item</th>
      <th>Member</th>
      <th>Issue date & time</th>
      <th>Due date</th>
      <th>Return date</th>
      <th>Status</th>
      <th>Action</th>
     </tr>
    </thead>

    <tbody>
     {loans.map(l=>
      <tr key={l._id}>
       <td data-label="Item">
        <b>{l.itemTitle}</b>
        <small>{l.itemType}</small>
       </td>

       <td data-label="Member">
        <b>{l.member?.name||"You"}</b>
        {l.member?.email&&<small>{l.member.email}</small>}
        {l.member?.memberCode&&<small>{l.member.memberCode}</small>}
       </td>

       <td data-label="Issue date & time">
        {l.issueDate?new Date(l.issueDate).toLocaleString():"—"}
       </td>

       <td data-label="Due date">{date(l.dueDate)}</td>
       <td data-label="Return date">{l.returnDate?date(l.returnDate):"—"}</td>

       <td data-label="Status">
        <span className={`pill ${l.status==="Returned"?"good":new Date(l.dueDate)<new Date()?"warn":""}`}>
         {l.status==="Issued"&&new Date(l.dueDate)<new Date()
          ?"Overdue"
          :l.status
         }
        </span>
       </td>

       <td data-label="Action">
        {l.status==="Issued"&&staff&&
         <button className="small-primary" onClick={()=>onReturn(l)}>
          <RotateCcw size={14}/> Return
         </button>
        }
       </td>
      </tr>
     )}
    </tbody>
   </table>

   {!loans.length&&
    <div className="empty">No borrowing records to show.</div>
   }
  </div>
 );
}

createRoot(document.getElementById("root")).render(<App/>);
