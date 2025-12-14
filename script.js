   /* CLARITY 4.5  */

        const DB_KEY = 'clarity_v4_users';
        const SESSION_KEY = 'clarity_v4_session';

        // moduli per autentikim
        const Auth =
         {
            users: JSON.parse (localStorage .getItem(DB_KEY)) || {},
            
            init: function() {
                const session =  localStorage.getItem (SESSION_KEY);

                if  (session) {
                     this.loadDashboard (session);

                }
            },

            signup:  function()  {
                
                const u = document.getElementById('s-user').value.trim();
                
                const p = document.getElementById('s-pass').value.trim();
                 const terms  = document.getElementById('terms-check').checked;
                const err =  document.getElementById('signup-error');

                if(!u || !p) { err.innerText = "All fields required."; return; }
                  if(!terms) { err.innerText = "You must agree to the Terms of Service."; return; }
                
                  if(this.users[u]) { err.innerText = "Username already taken."; return; }

                // ruajtja e userit
                this.users[u] = { 

                     password: p, 
                    data: { 
                        tasks: [], events: {}, note: "", points: 50,
                        theme: { dark: false, accent: '#007AFF', bg: 'linear-gradient(135deg, #E0C3FC 0%, #8EC5FC 100%)' }
                    } 
                };
                localStorage.setItem(DB_KEY, JSON.stringify(this.users));
                
                   Utils.showModal ("Welcome!", "Account created. You earned +50 Bonus Points.", "✨");
                
                   this.toggle('login') ;
                document.getElementById('l-user').value = u;
                 document.getElementById('l-pass').focus();
            },

            login: function()  {
                 const u =  document. getElementById('l-user').value.trim();
               
                 const p = document.getElementById('l-pass').value.trim();
                const err  = document.getElementById('login-error');

                 if(!u || !p) { err.innerText = "Please enter credentials."; return; }
                

                if(this.users[u] &&  this.users[u].password  === p)  {
                     localStorage.setItem (SESSION_KEY, u);
                    this.loadDashboard(u);
                } else  {
                   
                    err.innerText = "Invalid username or password.";
                      document.getElementById('login-box').style.transform = "translateX(10px)";
                    
                      setTimeout(()  => document.getElementById('login-box') .style.transform =  "translateX(0)", 200);
                }
            },

             loadDashboard: function (username)  {
               
                document.getElementById('auth-layer').style.opacity = '0';
                setTimeout(() => document.getElementById('auth-layer') .classList.add('hidden'), 400);
                
                document.getElementById ('dashboard').classList.add('active');
                  
                document.getElementById('user-name').innerText = username;
                
                document.getElementById('user-avatar').innerText = username[0].toUpperCase();
                
                // load user data
                const  userData =  this.users [username].data  || {};
                
                  if(userData.points === undefined) userData.points = 0;
               
               if(userData.theme === undefined) userData.theme = { dark: false, accent: '#007AFF', bg: 'linear-gradient(135deg, #E0C3FC 0%, #8EC5FC 100%)' };
                
                 document.getElementById ('scratchpad-text').value = userData.note ||  "" ;
                document.getElementById('sidebar-points').innerText = userData.points ;
                
                Tasks.list = userData.tasks ||  [];
                 
            Calendar.events = userData.events  || {} ;
                
                  Theme.load(userData.theme );
                Tasks.render() ;

                 Calendar.render();
            } ,

            logout:  function() {
                localStorage.removeItem (SESSION_KEY);

                location.reload();
            },

            deleteAccount: function() {
                 const u = localStorage.getItem(SESSION_KEY);
                
                 if(confirm(`Are you sure you want to delete ${u}? This is permanent.`)) {
                      delete this.users[u];
                   
                      localStorage.setItem(DB_KEY, JSON.stringify(this.users));
                     this.logout();
               
                    }
            },

            toggle:  function(view) {
                document .querySelectorAll('.auth-box').forEach(el => el.classList.add('hidden'));
                
                document.getElementById('login-error').innerText = "";
                 document.getElementById('signup-error').innerText = "";
                
                if(view ===  'signup')  document.getElementById('signup-box') .classList.remove ('hidden');

                else  document. getElementById ('login-box'). classList.remove('hidden') ;
             }
        };

        // theme

          const Theme = {
            
             current: {} ,
            
           
             load: function(themeData) {
                  this.current = themeData;
            
                  if(themeData.dark) document.body.classList.add('dark-theme');
                else document.body.classList.remove('dark-theme');
                
                
                this.applyAccent(themeData.accent) ;
                
                this.applyBg (themeData.bg);
            } ,
            
            toggleDark:  function() {
                 
                document.body.classList.toggle('dark-theme');
                 this.current.dark = document.body.classList.contains('dark-theme');
                
                 Utils.saveData();
            },
            
            setAccent: function(color) {
                 this.current.accent = color;
                
                 this.applyAccent(color);
            Utils.saveData();
            } ,
            
            applyAccent:  function(color) {
                 document.documentElement.style.setProperty('--primary', color);
               
                 document.documentElement.style.setProperty('--primary-gradient', `linear-gradient(135deg, ${color}, ${this.shadeColor(color, -20)})`);
            } ,
            
         setBg: function(bg) {
                 this.current.bg = bg;
                
                 this.applyBg(bg);
                
                 Utils.saveData ();
            },
            
          applyBg:  function(bg)  {
                
            document.documentElement.style. setProperty('--bg-gradient', bg) ;
            },

            shadeColor: function(color, percent) {
                 var R = parseInt (color.substring(1,3),16) ;
                 
                 var G = parseInt(color.substring (3,5),16);
               
                 var B = parseInt(color.substring(5,7),16) ;
                R =  parseInt(R  * (100 + percent) / 100);
                G  = parseInt(G * (100 + percent)  / 100) ;
                 B = parseInt(B *  (100 + percent) / 100);
                R =  (R <255)? R:255;  
                 G = (G< 255)?G:255;  
                B = (B <255) ?B:255 ;  
                
                return  "#"+ ((1<< 24)+ (R <<16)+ (G<<8) +B). toString(16) .slice(1) ;
            }
        };

        // kalendari
        const Calendar = {
             currentDate : new  Date(),
            events: {}, 

             changeMonth : function (delta)  {
               
                this.currentDate.setMonth(this.currentDate.getMonth() + delta);
                
                this.render();
            },

            render: function() {
                 const year = this.currentDate.getFullYear();
               
                 const month = this.currentDate .getMonth();
                const  firstDay  = new  Date(year, month, 1) . getDay();
                 
                const  daysInMonth = new Date(year , month + 1, 0). getDate();
                
                document. getElementById('cal-month-year'). innerText = 
                     this.currentDate.toLocaleDateString('en-US', { month: 'long', year: 'numeric' }) ;

                const  container  = document.getElementById ('cal-days-container') ;
                 container.innerHTML  = "";

                for (let i=0 ; i <firstDay; i++)  {
                    
                    const div = document.createElement ('div');
                     div.className = 'cal-day empty';
                    
                     container.appendChild(div);
                }

                const todayStr  = new Date(). toDateString() ;
               
                
                for (let i=1; i<=daysInMonth; i++) {
                     const dateObj  = new Date(year, month, i);
                     
                     const dateKey  = dateObj. toISOString ().split('T')[0];
                    const div = document.createElement('div') ;
                    div. className =  'cal-day';
                      if(dateObj.toDateString() === todayStr) div.classList.add('today');
                    
                     div. innerHTML = `<span>${i}</span>`;
                    
                    if
                    (this.events[dateKey])  {
                        
                        this .events[dateKey].forEach (ev => {
                             div.innerHTML += `<div class="event-badge">${ev}</div>`;
                        }); 
                        
                    }

                    div.onclick  = ()  => {
                         const newEvent = prompt(`Add event for ${i}/${month+1}:`);
                      
                         if( newEvent)  {
                           
                            if(!this.events[dateKey]) this.events[dateKey] = [];
                            
                            this.events[dateKey] .push(newEvent);
                            
                           
                            const dateStr = dateObj.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
                             Tasks.list.push({ text: newEvent, done: false, deadline: dateStr });
                            
                            Utils. saveData();
                            
                            this.render();

                            Tasks. render(); 
                        }
                    };

                    container. appendChild(div);
                }
            }
        };

        // tasks moduli
        const  Tasks  = {
            list : [] ,
            add:  function()  {
                const input =  document.getElementById('new-task-input');
                 
                if(input.value.trim()) {
                     this.list.push({  text: input. value,  done: false, deadline: null });
                    input.value = "" ;
                     Utils.saveData();
                    
                     this.render();
                } 
           
            },
            toggle:  function(index) {
              
                const u = localStorage .getItem(SESSION_KEY);
                
                 const user = Auth. users[u];
                
                this.list[index]. done = !this.list[index].done;
                
                if(this.list[ index].done) {
                     user.data.points += 50;
                Utils.showModal("Great Job!", "+50 Points added to your balance.", "💰");
                } else  {
                    user.data .points -=  50;

                } 
                
                document .getElementById ('sidebar-points').innerText =  user.data.points ;
                
                 Utils.saveData() ;
                this.render();
            } ,
            render :  function( ) 
             {
                const  ul =  document.getElementById('task-list');
                 ul. innerHTML = "";
                this.list.forEach((t, i) => {
                 
                    const  li =  document.createElement ('li');
                    li.style.padding =  "10px" ;
                      li.style .borderBottom  = "1px  solid var(--glass-border)" ;
                    li.style.display =  "flex" ;
                    
                     li.style.alignItems = "center" ;
                    li.style . gap  = "10px " ;
                    
                    const  deadlineHtml = t.deadline 
                        ? `<span style="  font-size: 11px  ; background  : var(--danger) ;  color : white; padding: 2px 6px; border-radius: 4px; margin-left: auto;">📅 Due: ${t.deadline}</span>` 
                         :  '';

                    li.innerHTML = `
                         <input type="checkbox" ${t.done ? 'checked' : ''} onchange="Tasks.toggle(${i})">
                    <span style="text-decoration: ${t.done ? 'line-through' : 'none'}; color:
                     ${t.done ? 'var(--text-sec)' : 'var(--text-main)'}">${t.text}</span>
                       
                    ${deadlineHtml}
                    `;
                    ul .appendChild(li);
                } ) ;
             }
       
            };

        // rewards
        const Rewards  = {
            
             timerInterval:  null,
            
            buy : function(cost, minutes) {
                const u  = localStorage.getItem(SESSION_KEY);
                const user  = Auth.users[u];
                
                if(user.data.points  >= cost)  {
                    if(confirm(`Spend ${cost}  Points for a ${minutes}  min break?`) ) {
                        user.data.points  -= cost;
                        document.getElementById ( 'sidebar-points').innerText = user.data.points;
                        Utils. saveData();
                        this .startBreak(minutes * 60);
                    } 
                }  else {
                    
                     Utils.showModal("Insufficient Funds", `You need ${cost} points. You have ${user.data.points}.`, "🚫");
                }
            } , 

             startBreak : function (seconds)  {
                document .getElementById('break-timer-card') .classList.remove ('hidden') ;
                 let timeLeft = seconds;
                
                 this .updateDisplay(timeLeft) ;
                
                if (this.timerInterval) clearInterval (this.timerInterval);
                
                this. timerInterval =  setInterval(() =>  {
                     timeLeft--;
                    
                     this.updateDisplay(timeLeft);
                      if(timeLeft <= 0) {
                        
                        this.endBreak();
                        
                        Utils.showModal("Break Over", "Time to get back to work!", "⏰");
                    }
                }, 
                1000);
            },

            updateDisplay : function(s)  {
                const  m =  Math.floor(s / 60);
                 const sec = s % 60;
              
                 document.getElementById('break-display').innerText = 
                     `${m}:${sec.toString().padStart(2, '0')}`;
            },

            endBreak:  function() {
                 clearInterval(this.timerInterval);
               
              this.timerInterval = null;
                 document.getElementById('break-timer-card').classList.add('hidden');
             }
        };

        // navigation bar

        const Nav  = {
             to: function(pageId, btn) {
                 document.querySelectorAll('.page-section').forEach(el => el.classList.add('hidden'));
             document.getElementById('view-' + pageId).classList.remove('hidden');
                
                 if(btn) {
                     document.querySelectorAll('.nav-link').forEach(el => el.classList.remove('active'));

                    btn.classList.add('active');
                }
            }
        };

        const Breath  = {
            interval:  null, 
             toggle: function() {
               
                const widget = document.getElementById('breath-widget');
                 if(this.interval) {
                    
                    clearInterval(this.interval) ;
                     this. interval =  null;
                    widget.classList.remove('inhale', 'exhale');
                    widget .innerText =  "BREATHE";
                }  else
                     {
                    widget.innerText = "Inhale...";
                    widget .classList.add ('inhale');
                      this.interval =  setInterval(() => {
                         
                        if (widget .classList.contains('inhale'))  {
                           
                            widget.classList. remove('inhale') ;
                             widget.classList.add('exhale');
                             widget.innerText = "Exhale...";
                         }  else {
                             widget.classList.remove('exhale');
                            widget.classList.add('inhale');
                             widget.innerText = "Inhale...";
                        } 
                    },  
                    4000);
                }
            }
        };

        const Utils  = {
             saveNote: function() {
                
                const val = document.getElementById('scratchpad-text').value;
                 const u = localStorage.getItem(SESSION_KEY);
            Auth.users[u].data.note = val;
                 
            localStorage.setItem(DB_KEY, JSON.stringify(Auth.users));
            },
            saveData:  function() {
                const u  = localStorage.getItem(SESSION_KEY);

                Auth.users[u].data.tasks  = Tasks.list ;

                Auth.users [u].data.events = Calendar.events;
                if(Theme.current)  Auth.users[u].data.theme = Theme.current ;
                
                 localStorage.setItem(DB_KEY, JSON.stringify(Auth.users));
            },
            exportData :  function() {
                 const u = localStorage.getItem(SESSION_KEY);
            
                 const dataStr = "data:text/json;charset=utf-8," +  encodeURIComponent(JSON.stringify(Auth.users[u]));
                const node = document. createElement ('a');
             node. setAttribute ("href", dataStr);
                node.setAttribute("download", u + "_clarity_data.json");
                document.body.appendChild(node);
                 node.click() ;
                node.remove();
            },
            showModal : function(title, body, icon)  {
                document .getElementById('msg-title').innerText = title;
                 document.getElementById('msg-body').innerText = body;
                document.getElementById('msg-icon').innerText = icon || "✨";
            document.getElementById('msg-modal').classList.add('show');
            },
            closeModal: function() {
                document.getElementById('msg-modal').classList.remove('show');
            }
        };

        // inicializimi
        Auth.init() ;