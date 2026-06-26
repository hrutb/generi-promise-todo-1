let base_url = `https://jsonplaceholder.typicode.com`;
 let todo_url= `${base_url}/todos`;



const todoContainer= document.getElementById('todoContainer');
const todoForm= document.getElementById('todoForm');
const titleControl= document.getElementById('title');
const completedControl= document.getElementById('completed');

const addTodo= document.getElementById('addTodo');
const updateTodo= document.getElementById('updateTodo');

const spinner = document.getElementById('spinner');






function snackbar(msg,icon){ 
    swal.fire({ 
        title:msg,
        icon:icon,
        timer:3000
    })
}



function tooltip(){
    $(function () {
        $('[data-toggle="tooltip"]').tooltip()
    })
}


let todoArr= [];

function  makeApiCall(method,url,body=null){ 
         
        return new Promise((resolve,reject)=>{
             spinner.classList.remove('d-none');  
             let xhr= new XMLHttpRequest(); 
                 xhr.open(method,url); 
                 xhr.send(body ? JSON.stringify(body):null);
                
                xhr.onload = function(){ 
                    let res =JSON.parse(xhr.response);
                          todoArr.push(res);
                          console.log(todoArr);

                    if(xhr.status>=200 && xhr.status<=299){ 
                         if(method==='GET' || Array.isArray(res)){  
                            resolve(res)
                             tooltip();

                          }else if(method==='POST'){ 
                            let obj = {...body,id:res.id};
                                resolve(obj);
                                tooltip();

                         }else if(method==="PATCH" || method==='PUT'){ 
                              resolve(res);
                              tooltip();
                       
                        }else{
                        
                            resolve()
                         }    
         
                }else{ 
                     reject(res);
                }
            }

            xhr.onerror = function(){ 
                      reject(xhr)

            }
        })
        
}



function createCards(arr){
     
         todoArr = Object.values(arr);
    let res ="";
        arr.forEach((ele,i)=>{ 
             res +=`<tr id=${ele.id}>
                                <td>${arr.length-i}</td>
                                <td>${ele.title}</td>
                                <td><span class="badge ${ele.completed ? "bg-success" :"bg-danger"}">${ele.completed ? "Completed":"Pending"}</td>
                                <td><i onclick="onEdit(this)" class="fa-solid fa-pen-to-square text-primary fa-2x"  ></i></td>
                                <td><i onclick="onRemove(this)" class="fa-solid fa-trash text-danger fa-2x" ></i></td>
                             </tr>`
        });
        todoContainer.innerHTML=res;
} 


function fetchPost(){
    
    makeApiCall("GET", todo_url, null)
       .then((res)=>{ 
           createCards(res);
            snackbar('New data added successfully...!', 'success');
       })
        .catch(()=>{
            snackbar('FAILED TO LOAD...!', 'error');
        })
        .finally(()=>{ 
             spinner.classList.add('d-none');  
         })
}


fetchPost();




function onSubmit(eve){ 
      eve.preventDefault();
      let newObj= { 
          title:titleControl.value ,
          completed:completedControl.value === 'Complete'

          } 
            todoArr.unshift(newObj);
          
        makeApiCall('POST', todo_url,newObj)
          .then(()=>{ 
              createSingleCard(newObj);
             todoForm.reset();
             snackbar('New todo added successfully','success');
           })
        .catch(()=>{ 
          snackbar('FAILED TO LOAD ','error')
         })
        .finally(()=>{ 
           spinner.classList.add('d-none')
         })
}






function createSingleCard(newObj){ 
            
     let tr= document.createElement('tr')
         tr.id= newObj.id ; 
           
         tr.innerHTML =`   <tr>
                                        <td>${todoArr.length-1}</td>
                                        <td>${newObj.title}</td>
                                        <td><span class="badge ${newObj.completed ? "bg-success" :"bg-danger"}">${newObj.completed ? "Completed":"Pending"}</td>
                                        <td><i onclick="onEdit(this)" class="fa-solid fa-pen-to-square text-primary fa-2x"  onclick="onEdit(this)"></i></td>
                                        <td><i onclick="onRemove(this)" class="fa-solid fa-trash text-danger fa-2x"  onclick="onEdit(this)"></i></td>
                            </tr>`
      
    todoContainer.prepend(tr) ;  
}


function onRemove(ele){ 
      let removeId =ele.closest('tr').id;
          localStorage.setItem('removeId', removeId);
      let removeUrl =`${todo_url}/${removeId}`;
      Swal.fire({
            title: "Are you sure?",
            text: "You won't be able to revert this!",
            icon: "warning",
            showCancelButton: true,
            confirmButtonColor: "#3085d6",
            cancelButtonColor: "#d33",
            confirmButtonText: "Yes, delete it!"
            }).then((result) => {
            if (result.isConfirmed) { 
                
                makeApiCall('DELETE', removeUrl,null)
                 .then(()=>{ 
                         deleteTodo();  
                           snackbar(' delete successfully','success');
                           
                        }) 
                    .catch(()=>{ 
                           snackbar('Failed to delete','error');
                    })
                    .finally(()=>{ 
                        spinner.classList.add('d-none');
                    })
               }
            });

           let alltr= document.querySelectorAll('#todoContainer tr')
               alltr.forEach((ele,i)=>{ 
                                ele.firstElementChild.innerText =alltr.length-i;
           }) 
}




function deleteTodo(){ 
         let remove = localStorage.getItem('removeId');
         document.getElementById(remove).remove();
}

function  onEdit(ele){ 
      let editId= ele.closest('tr').id;

      let editUrl = `${todo_url}/${editId}`;
 
     makeApiCall("GET", editUrl,null)
            .then((res)=>{ 
                editPost(res);
                window.scrollTo({top:0,behavior:'smooth'});    
            })
            .catch(()=>{ 
                snackbar('Failed to edit data', 'error')
                spinner.classList.add('d-none');
                    
            })
            .finally(()=>{ 
                spinner.classList.add('d-none');
            })


    }




function editPost(editObj){  
      titleControl.value = editObj.title ; 
   
        if(editObj.completed){ 
            completedControl.value === 'Complete'        
        }else{ 
            completedControl.value === 'ending'        
             
        }
       

      addTodo.classList.add('d-none');
      updateTodo.classList.remove('d-none');

}



function onUpdate(){ 
        let updateId= localStorage.getItem("editId"); 
        let updateUrl = `${todo_url}/${updateId}`;
         let updateObj = {  
              title:titleControl.value ,
              completed:completedControl.value
            }
        makeApiCall('PATCH',updateUrl,updateObj) 
          .then(()=>{ 
                updateTr(updateObj); 
              snackbar('todo is updated', 'success');
          })
          .catch(()=>{ 
                    snackbar('failed to udpate', 'error');
          })        
          .finally(()=>{ 
                   spinner.classList.add('d-none');
          })
}



function updateTr(updateObj){ 
                let update = localStorage.getItem('editId');
                let tr = document.getElementById(update); 
                    tr.innerHTML= ` <tr>
                                        <td>${todoArr.length}</td>
                                        <td>${updateObj.title}</td>
                                        <td><span class="badge ${updateObj.completed ? "bg-success" :"bg-danger"}">${updateObj.completed ? "Completed":"Pending"}</td>
                                        <td><i onclick="onEdit(this)" class="fa-solid fa-pen-to-square text-primary fa-2x"  onclick="onEdit(this)"></i></td>
                                        <td><i onclick="onRemove(this)" class="fa-solid fa-trash text-danger fa-2x"  onclick="onEdit(this)"></i></td>
                                   </tr>`
                    //   tr[1].innerText = updateObj.title ;
                    //   tr[2].innerText = updateObj.completed
                 
                                   addTodo.classList.remove('d-none');
                                   updateTodo.classList.add('d-none');

}




todoForm.addEventListener('submit', onSubmit);
updateTodo.addEventListener('click', onUpdate)